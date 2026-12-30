// Handles incoming registration and login requests and sends HTTP responses.
const {userRegister,userLogin} = require('../services/authService')

const registerUser = async (req,res) => {
    try{
            await userRegister(req);
            return res.status(201).json({message:"User registered successfully"});
    }catch(error)
    {
            return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"});
    }
}

const loginUser = async(req,res) =>{
    try{
        const data = await userLogin(req);

        //return the token cookie and response
        return res.cookie("token", data.token, {
                httpOnly: true,
                secure: false,
                sameSite: "lax",
                maxAge: 6 * 60 * 60 * 1000
            }).status(200).json({message:"login successful",data:data.data})
            
    }catch(error)
    {
        return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"});
    }
}


// Clears the authentication cookie from the browser during logout.
const logoutUser = (req, res) => {
    return res.clearCookie("token", {
        httpOnly: true,
        secure: false,
        sameSite: "lax"
    }).status(200).json({ message: "Logout successful" });
};

module.exports = {registerUser,loginUser,logoutUser}