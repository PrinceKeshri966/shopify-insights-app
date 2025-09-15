import { shopifyApi, Session } from "@shopify/shopify-api";
import '@shopify/shopify-api/adapters/node';

export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: [
    "read_products",
    "write_products",
    "write_customers",
    "read_customers",
  ],
  hostName: "your-app-domain.com",
});

export const session = new Session({
  id: "insightsapp.myshopify.com",
  shop: "insightsapp.myshopify.com",
  state: "some-random-string",
  isOnline: false,
  accessToken: process.env.SHOPIFY_ACCESS_TOKEN,
});
