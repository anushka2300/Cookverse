const passport = require('passport');
const router=require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { toPublicUser } = require('../helpers/publicUser');
const {
  buildResetUrl,
  createResetToken,
  getPasswordError,
  hashResetToken,
} = require('../helpers/passwordReset');
const { createRateLimiter } = require('../middleware/rateLimit');
const { SESSION_COOKIE_NAME, sessionCookieOptions } = require('../config/sessionCookie');
const { isEmailConfigured, sendPasswordResetEmail } = require('../services/emailService');

const passwordResetLimit = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
  message: 'Too many attempts. Please wait 15 minutes and try again.',
};

 
router.post('/signup',async(req,res)=>{
  try{
    const {name,email,password}=req.body;
     const existingUser = await User.findOne({ email });
        if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }
    
    const hash=await bcrypt.hash(password,10);
    const user=new User({name,email,password:hash});
    await user.save();
    res.status(201).json({msg:'user registered'});
  }
  catch(err){
    res.status(500).json({error:err})
  }
})

router.post('/login',passport.authenticate('local'),(req,res)=>{
    res.json(toPublicUser(req.user));
})

async function issuePasswordReset(email) {
  const { token, tokenHash, expiresAt } = createResetToken();
  const user = await User.findOneAndUpdate(
    { email },
    { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt },
  );
  if (user) await sendPasswordResetEmail(user.email, buildResetUrl(process.env.CLIENT_URL, token));
}

router.post('/forgot-password', createRateLimiter(passwordResetLimit), (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  if (!email) return res.status(400).json({ message: 'Enter your email address' });
  if (!isEmailConfigured()) {
    console.error('Password reset is unavailable: BREVO_API_KEY, EMAIL_FROM and CLIENT_URL are required');
    return res.status(503).json({ message: 'Password reset is not available right now. Please try again later.' });
  }

  // Not awaited: neither the reply nor its timing should reveal whether the account exists.
  issuePasswordReset(email).catch((error) => {
    console.error('Could not send password reset email:', error.message);
  });
  return res.json({ message: 'If an account uses that email, a reset link is on its way.' });
});

router.post('/reset-password', createRateLimiter(passwordResetLimit), async (req, res) => {
  const { token, password } = req.body || {};
  const passwordError = getPasswordError(password);
  if (passwordError) return res.status(400).json({ message: passwordError });
  if (typeof token !== 'string' || !token) {
    return res.status(400).json({ message: 'This reset link is invalid or has expired' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    // Matching and clearing the token in one update means a link can only be used once.
    const user = await User.findOneAndUpdate(
      { passwordResetTokenHash: hashResetToken(token), passwordResetExpiresAt: { $gt: new Date() } },
      { $set: { password: hash }, $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } },
    );
    if (!user) return res.status(400).json({ message: 'This reset link is invalid or has expired' });
    return res.json({ message: 'Password updated' });
  } catch (error) {
    console.error('Could not reset password:', error.message);
    return res.status(500).json({ message: 'Could not reset your password. Please try again.' });
  }
});

router.get('/google',passport.authenticate('google',{scope:['profile','email']}));
 
 
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login` }),
  function(req, res) {
   res.send(`
  <script>
    if (window.opener) {
      window.opener.postMessage('success', '*');
      window.close();
    } else {
      window.location.replace(${JSON.stringify(process.env.CLIENT_URL)});
    }
  </script>
`);
  }
);


// Answers with JSON, not a redirect: the frontend calls this with fetch, and following a
// redirect to the frontend's own site fails CORS, so the browser never saw the logout succeed.
router.get('/logout', (req, res) => {
  req.logout((logoutError) => {
    if (logoutError) {
      console.error('Could not log out:', logoutError.message);
      return res.status(500).json({ message: 'Could not log out. Please try again.' });
    }
    return req.session.destroy((destroyError) => {
      if (destroyError) console.error('Could not remove the session:', destroyError.message);
      res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
      return res.json({ message: 'Logged out' });
    });
  });
});

router.get('/user', (req, res) => {
  res.json(toPublicUser(req.user));
});

module.exports=router;