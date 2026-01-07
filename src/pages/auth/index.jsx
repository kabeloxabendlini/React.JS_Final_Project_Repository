import { auth, provider } from "../../config/firebase-config";
import { signInWithPopup, EmailAuthProvider, linkWithCredential } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";
import { useNavigate, Navigate } from "react-router-dom";
import { useGetUserInfo } from "../../hooks/useGetUserInfo";
import "./styles.css";

export const Auth = () => {
  const navigate = useNavigate();
  const { isAuth } = useGetUserInfo();
  const db = getDatabase();

  const signInWithGoogle = async () => {
    try {
      const results = await signInWithPopup(auth, provider);
      const user = results.user;
      const uid = user.uid;

      // ✅ Save user to Realtime Database (correct path)
      await set(ref(db, `users/${uid}`), {
        email: user.email,
        name: user.displayName,
        profilePhoto: user.photoURL,
        provider: user.providerData[0].providerId,
        createdAt: Date.now(),
      });

      const authInfo = {
        userID: uid,
        name: user.displayName,
        profilePhoto: user.photoURL,
        isAuth: true,
      };

      localStorage.setItem("auth", JSON.stringify(authInfo));

      // Optional password linking
      const shouldSetPassword = window.confirm(
        "Do you want to link a password to your Google account?"
      );

      if (shouldSetPassword) {
        const password = window.prompt("Enter a password:");
        if (password) {
          const credential = EmailAuthProvider.credential(user.email, password);
          await linkWithCredential(user, credential);
          alert("Password linked successfully!");
        }
      }

      navigate("/expense-tracker");
    } catch (err) {
      console.error("Login error:", err);
      alert(err.message);
    }
  };

  if (isAuth) {
    return <Navigate to="/expense-tracker" />;
  }

  return (
    <div className="login-page">
      <p>Sign In With Google to Continue</p>
      <button className="login-with-google-btn" onClick={signInWithGoogle}>
        Sign In With Google
      </button>
    </div>
  );
};
