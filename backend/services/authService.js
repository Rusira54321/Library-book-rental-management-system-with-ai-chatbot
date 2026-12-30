// Contains the registration and login business logic.
const User = require("../models/user");
const { hashPassword ,comparePassword} = require("../config/passwordHash");
const {generateToken, verifyToken} = require("../config/jwtConfig")
const userRegister = async (req) => {   
                const { name, email, password} = req.body;

                // Required field validation
                if (!name || !email || !password) {
                    const error = new Error("All fields are required");
                    error.statusCode = 400;
                    throw error;
                }

                // validate the fields variable types
                if (
                typeof name !== "string" ||
                typeof email !== "string" ||
                typeof password !== "string"
                ) {
                      const error = new Error("Invalid input format");
                      error.statusCode = 400;
                      throw error;
                  }
                
                // trimm fields
                const trimmedName = name.trim();
                const trimmedEmail = email.trim();
                const trimmedPassword = password.trim();

                //name validation
                if (trimmedName.length < 2 || trimmedName.length > 50) {
                    const error = new Error("Name must be between 2 and 50 characters");
                    error.statusCode = 400;
                    throw error;
                }

                // Email validation
                const normalizedEmail = trimmedEmail.toLowerCase();

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailRegex.test(normalizedEmail)) {
                    const error = new Error("Please enter a valid email address");
                    error.statusCode = 400;
                    throw error;
                }

                // Password length validation
                if (trimmedPassword.length < 8 || trimmedPassword.length > 64) {
                    const error = new Error("Password must be between 8 and 64 characters");
                    error.statusCode = 400;
                    throw error;
                }

                // Password strength validation
                const passwordRegex =
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]+$/;

                if (!passwordRegex.test(trimmedPassword)) {
                    const error = new Error(
                        "Password must contain uppercase, lowercase, number and special character"
                    );
                    error.statusCode = 400;
                    throw error;
                }

                //  Check existing email
                const existingUser = await User.findOne({
                    email: normalizedEmail
                });

                if (existingUser) {
                    const error = new Error("Email is already registered");
                    error.statusCode = 409;
                    throw error;
                }

                //  Hash password
                const hashedPassword = await hashPassword(trimmedPassword);

                // Create user
                const newUser = new User({
                    name: trimmedName,
                    email: normalizedEmail,
                    password: hashedPassword,
                    role: "customer"
                });

                await newUser.save();

                return newUser;
    
};

const userLogin = async(req) =>{
      const {email,password} = req.body;

      // Required field validation
      if(!email || !password)
      {
        const error = new Error("All fields required");
        error.statusCode = 400;
        throw error
      }
      
      // checking the data type of email and password
      if(typeof email !== "string" || typeof password !== "string")
      {
         const error = new Error("Invalid input format");
         error.statusCode = 400;
         throw error;
      }
      
      //trimm email and password 
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();
      //validate email
      const normalizedEmail = trimmedEmail.toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      if(!emailRegex.test(normalizedEmail))
      {
        const error = new Error("Please enter a valid email address");
        error.statusCode = 400;
        throw error;
      }
      //validate password
      if(trimmedPassword.length<=0)
      {
        const error = new Error("The password is empty. Please enter the password");
        error.statusCode = 400;
        throw error;
      }
      //check if the user is already exist
      const user = await User.findOne({
        email:normalizedEmail
      })
      // throw exception if the user is not exist
      if(!user)
      {
            const error = new Error("The user is not found. Enter valid credentials");
            error.statusCode = 401;
            throw error;
      }
      
      //password checking
      const existingUserHashedPassword = user.password;
      const isPasswordMatch = await comparePassword(trimmedPassword,existingUserHashedPassword)
      
      if(!isPasswordMatch)
      {
          const error = new Error("password is not correct.")
          error.statusCode = 401;
          throw error;
      }
      //generate jwt token
      const token = generateToken(user);
      //return the token and user data
      return {
        data:{
            role:user.role,
            name:user.name
        },
        token
      }
      
}
module.exports = { userRegister, userLogin };