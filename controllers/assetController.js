const mongoose = require('mongoose');
const assetService = require('../services/assetService');

const allowed = ['assetTag', 'name', 'category', 'serialNumber', 'status', 'assignedTo', 'department', 'purchaseDate', 'warrantyExpiry', 'notes'];
const pick = (body) => Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)));
const isValidId = (id) => mongoose.isValidObjectId(id);

exports.createAsset = async (req, res, next) => {
  try { const asset = await assetService.createAsset(pick(req.body)); res.status(201).json({ message: 'Asset created successfully', asset }); } catch (error) { next(error); }
};
exports.getAssets = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const status = String(req.query.status || '').trim();
    const result = await assetService.getAssets({ page, limit, search: String(req.query.search || '').trim(), status });
    res.json({ message: 'Assets retrieved successfully', ...result });
  } catch (error) { next(error); }
};
exports.getAssetById = async (req, res, next) => {
  try { if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid asset ID' }); const asset = await assetService.getAssetById(req.params.id); if (!asset) return res.status(404).json({ message: 'Asset not found' }); res.json({ asset }); } catch (error) { next(error); }
};
exports.updateAsset = async (req, res, next) => {
  try { if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid asset ID' }); const data = pick(req.body); if (!Object.keys(data).length) return res.status(400).json({ message: 'Provide at least one valid field to update' }); const asset = await assetService.updateAsset(req.params.id, data); if (!asset) return res.status(404).json({ message: 'Asset not found' }); res.json({ message: 'Asset updated successfully', asset }); } catch (error) { next(error); }
};
exports.deleteAsset = async (req, res, next) => {
  try { if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid asset ID' }); const asset = await assetService.deleteAsset(req.params.id); if (!asset) return res.status(404).json({ message: 'Asset not found' }); res.json({ message: 'Asset deleted successfully', assetId: asset._id }); } catch (error) { next(error); }
};
