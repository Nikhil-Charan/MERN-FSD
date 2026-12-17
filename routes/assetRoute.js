const express = require('express');
const controller = require('../controllers/assetController');

const router = express.Router();
router.route('/').get(controller.getAssets).post(controller.createAsset);
router.route('/:id').get(controller.getAssetById).patch(controller.updateAsset).delete(controller.deleteAsset);
module.exports = router;
