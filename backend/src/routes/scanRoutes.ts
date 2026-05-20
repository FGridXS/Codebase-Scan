import { Router } from 'express';
import {
  startScan,
  getScanProgress,
  getScanResult,
  checkAiConnection,
  listScans,
} from '../controllers/scanController';
import { browseFolder } from '../controllers/browserController';
import { listDirectory } from '../controllers/fsController';

const router = Router();

router.post('/scan/start', startScan);
router.get('/scan/:scanId/progress', getScanProgress);
router.get('/scan/:scanId/result', getScanResult);
router.get('/scans', listScans);
router.get('/ai/check', checkAiConnection);
router.get('/browse/folder', browseFolder);
router.get('/fs/list', listDirectory);

export default router;
