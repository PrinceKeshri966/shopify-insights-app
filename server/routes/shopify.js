import express from "express";
import crypto from "crypto";
import { shopifyApi, LATEST_API_VERSION } from "@shopify/shopify-api";
import auth from "../middleware/auth.js";
import { TenantModel, CustomerModel, OrderModel } from "../models/index.js";
const router = express.Router();
import '@shopify/shopify-api/adapters/node';
const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: [
    "read_customers",
    "write_customers",
    "read_orders",
    "write_orders",
    "read_products",
    "write_products",
  ],
  hostName: process.env.BACKEND_URL,
  apiVersion: LATEST_API_VERSION,
});

// router.get("/auth", auth, async (req, res) => {
//   const { tenantId } = req.user;
//   const tenant = await TenantModel.findByPk(tenantId);

//   if (!tenant) return res.status(404).json({ error: "Tenant not found" });

//   const shop = tenant.shopifyDomain;
//   const scopes = "read_customers,read_orders,read_products";
//   const redirectUri = `${process.env.BACKEND_URL}/api/shopify/callback`;
//   const state = crypto.randomBytes(16).toString("hex");

//   res.cookie("shopify_oauth_state", state, { httpOnly: true, secure: true });

//   const authUrl =
//     `https://${shop}/admin/oauth/authorize?` +
//     `client_id=${process.env.SHOPIFY_API_KEY}&` +
//     `scope=${scopes}&` +
//     `redirect_uri=${redirectUri}&` +
//     `state=${state}`;

//   // res.redirect(authUrl);
//   return res.redirect(authUrl);
// });

// router.get("/callback", async (req, res) => {
//   const { code, shop, state } = req.query;
//   const storedState = req.cookies["shopify_oauth_state"];
//   if (state !== storedState) return res.status(403).send("Invalid state");

//   const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       client_id: process.env.SHOPIFY_API_KEY,
//       client_secret: process.env.SHOPIFY_API_SECRET,
//       code,
//     }),
//   });

//   const data = await response.json();

//   if (!data.access_token)
//     return res.status(400).json({ error: "No access token" });

//   const tenant = await TenantModel.findOne({ where: { shopifyDomain: shop } });
//   await tenant.update({ shopifyAccessToken: data.access_token });

//   res.redirect(`${process.env.FRONTEND_URL}/dashboard?connected=true`);
// });

router.get("/auth", auth, async (req, res) => {
  try {
    console.log("Decoded user from JWT:", req.user);
    const tenantId = req.user?.tenantId;
    if (!tenantId) return res.status(401).json({ error: "No tenant in JWT" });

    const tenant = await TenantModel.findByPk(tenantId);
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    const shop = tenant.shopifyDomain.includes(".myshopify.com")
      ? tenant.shopifyDomain
      : `${tenant.shopifyDomain}.myshopify.com`;

    const state = crypto.randomBytes(16).toString("hex");

    await tenant.update({ oauthState: state });

    const scopes = process.env.SHOPIFY_SCOPES || "read_customers,read_orders,read_products";
    const redirectUri = process.env.SHOPIFY_REDIRECT_URI; 

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${encodeURIComponent(process.env.SHOPIFY_API_KEY)}&scope=${encodeURIComponent(scopes)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}`;

    return res.json({ authUrl });
  } catch (err) {
    console.error("Shopify auth init error:", err);
    return res.status(500).json({ error: "Failed to initialize Shopify OAuth" });
  }
});

router.get("/callback", async (req, res) => {
  try {
    const { code, shop, state } = req.query;
    if (!code || !shop || !state) {
      console.error("Callback missing params:", req.query);
      return res.status(400).send("Missing code/shop/state");
    }

    // Find tenant by saved oauthState
    const tenant = await TenantModel.findOne({ where: { oauthState: state } });
    if (!tenant) {
      console.error("No tenant found for state:", state);
      // show a helpful page to the user
      return res.status(400).send("Invalid OAuth state. Try connecting again.");
    }

    // Exchange code for access token
    const tokenResp = await axios.post(`https://${shop}/admin/oauth/access_token`, {
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
      code,
    }, { headers: { 'Content-Type': 'application/json' } });

    const tokenData = tokenResp.data;
    if (!tokenData?.access_token) {
      console.error("No access_token in response:", tokenData);
      return res.status(400).send("Failed to get access token from Shopify");
    }

    await tenant.update({
      shopifyAccessToken: tokenData.access_token,
      shopifyDomain: shop,
      oauthState: null,
      lastSyncAt: new Date(),
    });

    const frontend = process.env.FRONTEND_URL || "http://localhost:5173";
    return res.redirect(`${frontend}/dashboard?connected=true`);
  } catch (err) {
    console.error("OAuth callback error:", err.response?.data || err.message || err);
    const frontend = process.env.FRONTEND_URL || "http://localhost:5173";
    return res.redirect(`${frontend}/dashboard?error=oauth_failed`);
  }
});

router.get("/status", async (req, res) => {
  const { tenantId } = req.query;
  if (!tenantId) return res.json({ connected: false });

  const tenant = await Tenant.findByPk(tenantId);
  if (!tenant || !tenant.shopifyAccessToken) return res.json({ connected: false });

  return res.json({ connected: true });
});


router.post("/sync", auth, async (req, res) => {
  const { tenantId } = req.user;
  const tenant = await TenantModel.findByPk(tenantId);
  if (!tenant || !tenant.shopifyAccessToken) {
    return res.status(400).json({ error: "Shopify not connected" });
  }

  const shop = tenant.shopifyDomain;
  const token = tenant.shopifyAccessToken;

  try {
    const customersResponse = await fetch(
      `https://${shop}/admin/api/2025-01/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": token,
        },
        body: JSON.stringify({
          query: `{
            customers(first: 10) {
              edges {
                node {
                  id
                  email
                  firstName
                  lastName
                  totalSpent
                  ordersCount
                }
              }
            }
          }`,
        }),
      }
    );

    const customersData = await customersResponse.json();

    for (const edge of customersData.data.customers.edges) {
      const c = edge.node;
      await CustomerModel.upsert({
        shopifyId: c.id.replace("gid://shopify/Customer/", ""),
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        totalSpent: c.totalSpent,
        ordersCount: c.ordersCount,
        tenantId,
      });
    }

    res.json({ message: "Data synced successfully" });
  } catch (err) {
    console.error("Sync error", err);
    res.status(500).json({ error: "Sync failed" });
  }
});


export default router;
