
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  discoverProfiles,
  searchProfiles,
  getPublicProfiles,
  uploadMyProfilePhoto,
} from "../controllers/profileController.js";

import {
  unlockProfileContact,
} from "../controllers/contactUnlockController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";
import profilePhotoUpload from "../middleware/profilePhotoUpload.js";

const router = express.Router();

// Public profile photos only.
router.get("/public", optionalAuth, getPublicProfiles);

// Discovery controller.
router.get("/discover", optionalAuth, discoverProfiles);

// All routes below require login.
router.use(authMiddleware);

router.get("/me", getMyProfile);
router.put("/me", updateMyProfile);

router.post(
  "/me/photo",
  profilePhotoUpload.single("photo"),
  uploadMyProfilePhoto
);

// Free contact unlocking for logged-in members.
router.post(
  "/:profileId/contact-unlock",
  unlockProfileContact
);

// Advanced search for logged-in members.
router.get("/search", searchProfiles);

export default router;
