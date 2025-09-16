import express from "express"
import {TenantModel} from "../models/index.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { name, shopifyDomain, shopifyAccessToken } = req.body;
    const tenant = await TenantModel.create({
      name,
      shopifyDomain,
      shopifyAccessToken
    });
    res.status(201).json({ tenant });
  } catch (err) {
    console.error('Create tenant error:', err);
    res.status(500).json({ error: 'Failed to create tenant' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const tenant = await TenantModel.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ tenant });
  } catch (err) {
    console.error('Get tenant error:', err);
    res.status(500).json({ error: 'Failed to fetch tenant' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const tenants = await TenantModel.findAll();
    res.json(tenants);
  } catch (err) {
    console.error('List tenants error:', err);
    res.status(500).json({ error: 'Failed to get tenants' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const tenant = await TenantModel.findByPk(req.params.id);
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    await tenant.update(req.body);
    res.json({ tenant });
  } catch (err) {
    console.error('Update tenant error:', err);
    res.status(500).json({ error: 'Failed to update tenant' });
  }
});
export default router;
