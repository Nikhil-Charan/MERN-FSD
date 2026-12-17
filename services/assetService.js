const Asset = require('../models/assetSchema');

function searchFilter(search) {
  if (!search) return {};
  const expression = { $regex: search, $options: 'i' };
  return { $or: [{ assetTag: expression }, { name: expression }, { category: expression }, { assignedTo: expression }, { department: expression }] };
}

async function getAssets({ page = 1, limit = 10, search = '', status = '' } = {}) {
  const filter = { ...searchFilter(search) };
  if (status) filter.status = status;
  const [assets, total, statuses] = await Promise.all([
    Asset.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Asset.countDocuments(filter),
    Asset.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);
  const summary = { total: 0, Available: 0, Assigned: 0, Maintenance: 0, Retired: 0 };
  statuses.forEach(({ _id, count }) => { summary[_id] = count; summary.total += count; });
  return { assets, pagination: { total, page, limit, pages: Math.ceil(total / limit) }, summary };
}

function createAsset(data) { return Asset.create(data); }
function getAssetById(id) { return Asset.findById(id); }
async function updateAsset(id, data) {
  const updates = { ...data };
  if (updates.status && updates.status !== 'Assigned') updates.assignedTo = '';
  const asset = await Asset.findById(id);
  if (!asset) return null;
  Object.assign(asset, updates);
  return asset.save();
}
function deleteAsset(id) { return Asset.findByIdAndDelete(id); }

module.exports = { getAssets, createAsset, getAssetById, updateAsset, deleteAsset };
