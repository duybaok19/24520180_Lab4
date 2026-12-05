import express from 'express';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const VALID_ACTIONS = ['LIKE', 'NOPE', 'PASS'];

export function createSwipeRouter({ Profile, Swipe }) {
  const router = express.Router();

  // GET /profiles
  router.get('/profiles', async (req, res) => {
    try {
      const profiles = await Profile.find().lean();

      return res.status(200).json(profiles);
    } catch {
      return res.status(500).json({
        error: 'Failed to retrieve profiles',
      });
    }
  });

  // GET /swipes
  router.get('/swipes', async (req, res) => {
    try {
      const swipes = await Swipe.find()
        .sort({ createdAt: 1 })
        .lean();

      return res.status(200).json(swipes);
    } catch {
      return res.status(500).json({
        error: 'Failed to retrieve swipes',
      });
    }
  });

  // POST /swipe
  router.post('/swipe', async (req, res) => {
    try {
      // Chỉ lấy hai field được phép.
      const { profileId, action } = req.body ?? {};

      if (
        typeof profileId !== 'string' ||
        !OBJECT_ID_REGEX.test(profileId)
      ) {
        return res.status(400).json({
          error: 'Invalid profileId',
        });
      }

      if (!VALID_ACTIONS.includes(action)) {
        return res.status(400).json({
          error: 'Invalid action',
        });
      }

      const swipe = await Swipe.create({
        profileId,
        action,
      });

      return res.status(201).json(swipe);
    } catch {
      return res.status(500).json({
        error: 'Failed to create swipe',
      });
    }
  });

  // DELETE /swipe/:id
  router.delete('/swipe/:id', async (req, res) => {
    try {
      const { id } = req.params;

      if (!OBJECT_ID_REGEX.test(id)) {
        return res.status(400).json({
          error: 'Invalid swipe ID',
        });
      }

      const deletedSwipe = await Swipe.findByIdAndDelete(id);

      if (!deletedSwipe) {
        return res.status(404).json({
          error: 'Swipe not found',
        });
      }

      return res.status(204).end();
    } catch {
      return res.status(500).json({
        error: 'Failed to delete swipe',
      });
    }
  });

  return router;
}