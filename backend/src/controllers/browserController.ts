import { Request, Response } from 'express';
import { openFolderPicker } from '../services/folderBrowser';

export async function browseFolder(_req: Request, res: Response) {
  // Prevent browser and proxy caching — every click must trigger a fresh dialog
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  try {
    const folderPath = await openFolderPicker();
    if (folderPath) {
      res.json({ folderPath });
    } else {
      res.json({ folderPath: null, cancelled: true });
    }
  } catch (err: any) {
    console.error('[browserController] openFolderPicker error:', err.message);
    res.status(500).json({ error: 'Failed to open folder picker.' });
  }
}
