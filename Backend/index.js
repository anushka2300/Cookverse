const express = require("express");
const app = express();
require("dotenv").config();
const db = require("./db");
db();
const MongoStore = require("connect-mongo");
const cors = require("cors");
const corsOptions = {
  origin: ["http://localhost:5173", "https://cookverse-frontend.onrender.com"],
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
const passport = require("passport");
const session = require("express-session");
require("./passport");

app.set("trust proxy", 1);

const isProduction =
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";

app.use(
  session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URL,
      ttl: 24 * 60 * 60,
    }),
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
    console.log("🔥 REQUEST RECEIVED");
    console.log("Method:", req.method);
    console.log("URL:", req.originalUrl);

    next();
});

const authRoute = require("./routes/auth");
const dishRoute = require("./routes/dish");
const communityRoute = require("./routes/community");
const reviewsRoute = require("./routes/reviews");
const nutritionRoute = require("./routes/nutrition");
const aiRoute = require("./routes/ai");
app.use("/auth", authRoute);
app.use("/dish", dishRoute);
app.use("/community", communityRoute);
app.use("/reviews", reviewsRoute);
app.use("/nutrition", nutritionRoute);
app.use("/ai", aiRoute);
app.use("/health", require("./routes/health"));
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`listening on  port no. ${port}`);
});
