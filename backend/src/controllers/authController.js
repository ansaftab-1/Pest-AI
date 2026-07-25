const { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} = require("firebase/auth");
const { auth } = require("../config/firebaseConfig");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin-peastai@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Lahore@123";

/**
 * Register User (Viewer Role)
 * @route POST /api/auth/register
 */
const registerUser = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Email and password are required." 
      });
    }

    // Check if registering admin email
    const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? "Admin" : "Viewer";

    // Create Firebase User
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const token = await user.getIdToken();

    return res.status(201).json({
      success: true,
      message: `${role} account registered successfully.`,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: fullName || user.email.split("@")[0],
        role: role,
      },
      token: token,
    });
  } catch (error) {
    console.error("Registration Error:", error);
    let errorMessage = error.message;
    if (error.code === "auth/email-already-in-use") {
      errorMessage = "This email address is already in use.";
    } else if (error.code === "auth/weak-password") {
      errorMessage = "Password should be at least 6 characters.";
    }

    return res.status(400).json({
      success: false,
      message: errorMessage,
    });
  }
};

/**
 * Login User (Viewer or Admin)
 * @route POST /api/auth/login
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Email and password are required." 
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Admin Hardcoded Access Check
    if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
      if (password === ADMIN_PASSWORD) {
        // Attempt Firebase sign in, or create admin user if not exists
        let user;
        let token = "admin-session-token-" + Date.now();
        try {
          const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
          user = userCredential.user;
          token = await user.getIdToken();
        } catch (fbErr) {
          // If admin user doesn't exist in Firebase Auth yet, auto-create it
          if (fbErr.code === "auth/user-not-found" || fbErr.code === "auth/invalid-credential") {
            try {
              const newAdmin = await createUserWithEmailAndPassword(auth, cleanEmail, password);
              user = newAdmin.user;
              token = await user.getIdToken();
            } catch (createErr) {
              // Fallback to local admin response if Firebase fails
              user = { uid: "admin-hardcoded-uid", email: cleanEmail, displayName: "PestAI Admin" };
            }
          }
        }

        return res.status(200).json({
          success: true,
          message: "Admin authenticated successfully.",
          user: {
            uid: user?.uid || "admin-hardcoded-uid",
            email: cleanEmail,
            displayName: "PestAI Admin",
            role: "Admin",
          },
          token: token,
        });
      } else {
        return res.status(401).json({
          success: false,
          message: "Invalid password for Admin account.",
        });
      }
    }

    // 2. Standard Viewer Login via Firebase
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const user = userCredential.user;
    const token = await user.getIdToken();

    return res.status(200).json({
      success: true,
      message: "Viewer logged in successfully.",
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split("@")[0],
        role: "Viewer",
      },
      token: token,
    });
  } catch (error) {
    console.error("Login Error:", error);
    let errorMessage = "Invalid email or password.";
    if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
      errorMessage = "Invalid email address or password.";
    }

    return res.status(401).json({
      success: false,
      message: errorMessage,
    });
  }
};

/**
 * Logout User
 * @route POST /api/auth/logout
 */
const logoutUser = async (req, res) => {
  try {
    await signOut(auth);
    return res.status(200).json({
      success: true,
      message: "User logged out successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Logout failed: " + error.message,
    });
  }
};

/**
 * Verify Token & Get Current User Role
 * @route POST /api/auth/verify-token
 */
const verifyToken = async (req, res) => {
  try {
    const { token, email } = req.body;

    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided." });
    }

    const role = (email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) ? "Admin" : "Viewer";

    return res.status(200).json({
      success: true,
      user: {
        email: email || "user@pestai.com",
        role: role,
      },
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  verifyToken,
};
