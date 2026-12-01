
import mongoose from "mongoose";
import ContactUnlock from "../models/ContactUnlock.js";
import Profile from "../models/Profile.js";

export const unlockProfileContact = async (req, res) => {
  try {
    const memberId = req.user?._id || req.user?.id;
    const { profileId } = req.params;

    if (
      !memberId ||
      !mongoose.Types.ObjectId.isValid(profileId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid profile ID is required.",
      });
    }

    const profile = await Profile.findById(profileId)
      .populate({
        path: "user",
        select: "fullName email mobile role",
        match: { role: "user" },
      })
      .lean();

    if (!profile || !profile.user) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    if (String(profile.user._id) === String(memberId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot unlock your own contact details.",
      });
    }

    if (!profile.user.email && !profile.user.mobile) {
      return res.status(409).json({
        success: false,
        message: "Contact details are not available.",
      });
    }

    const existingUnlock = await ContactUnlock.findOne({
      member: memberId,
      profile: profile._id,
    }).lean();

    if (existingUnlock) {
      return res.status(200).json({
        success: true,
        alreadyUnlocked: true,
        message: "Contact details were already unlocked.",
        contact: {
          name: profile.user.fullName || "",
          email: profile.user.email || "",
          mobile: profile.user.mobile || "",
        },
      });
    }

    await ContactUnlock.create({
      member: memberId,
      profile: profile._id,
      profileOwner: profile.user._id,
    });

    return res.status(200).json({
      success: true,
      alreadyUnlocked: false,
      message: "Contact details unlocked successfully.",
      contact: {
        name: profile.user.fullName || "",
        email: profile.user.email || "",
        mobile: profile.user.mobile || "",
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        alreadyUnlocked: true,
        message: "Contact details were already unlocked.",
      });
    }

    console.error("Contact unlock error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to unlock contact details.",
    });
  }
};
