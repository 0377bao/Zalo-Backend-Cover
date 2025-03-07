const AccountRouter = require('./AccountRouter');
const FriendRouter = require('./FriendRouter');
const UserRouter = require('./UserRouter');

const router = (app) => {
    app.use("/api/account", AccountRouter);
    app.use("/api/friend", FriendRouter);
    app.use("/api/user", UserRouter);
}

module.exports = router;