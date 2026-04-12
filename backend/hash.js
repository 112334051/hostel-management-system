const bcrypt = require("bcryptjs");

bcrypt.hash("warden123", 10).then(console.log);