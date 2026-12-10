import { User } from "../model/user.model.js";

import { signAccessToken} from "../utils/jwtUtils.js"

import { setAccessTokenCookie, clearAccessTokenCookie} from "../utils/cookieUtils.js";

import { recordAuditLog } from "../utils/auditLog.js";
import {
  effectivePrivileges,
  PRIVILEGE_KEYS,
} from "../utils/permissions.js";

const registerUser =  async (req ,res) => {
    
    try{
        const { username, password, email} =  req.body;
        
        if (
          typeof username !== "string" ||
          typeof password !== "string" ||
          typeof email !== "string" ||
          !username.trim() ||
          !password ||
          !email.trim()
        ) {
            return res.status(400).json({message: "All fields are required!!"});
        }


        const emailNorm = email.toLowerCase().trim();
        const usernameNorm = username.toLowerCase().trim();

        if (usernameNorm.length < 4 || usernameNorm.length > 30) {
            return res.status(400).json({
                message: "Username must be between 4 and 30 characters",
            });
        }
        if (emailNorm.length > 254) {
            return res.status(400).json({ message: "Email is too long" });
        }
        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                message: "Password must be between 8 and 72 characters",
            });
        }

        // check if existing
        const existing = await User.findOne({ $or: [{email: emailNorm}, {username: usernameNorm}]});

            if(existing){
                return res.status(409).json({message: "User already exist"});
            }
        
        // create new user
        const user = await User.create({
            username: usernameNorm,
            email: emailNorm,
            password,
        });

        //registration logs the user in
        const token = signAccessToken(user);
        
        setAccessTokenCookie(res , token)

        //user created
        res.status(201).json({
            message: "Account created successfully",
            user: {
              id: user._id,
              email: user.email,
              username: user.username,
              role: user.role,
              department: user.department,
              privileges: effectivePrivileges(user),
            }
        })

    }catch(error){
       

        if(error.name==="ValidationError") {
            return res.status(400).json({message: error.message});
        }

        if(error.code===11000){

            return res.status(409).json({
                message: "User already exist"
            })
        }
        res.status(500).json({message: `Internal server error` });    
    }
};

// log in
const loginUser = async(req , res) => {
    
    try{
        const { username, email, password } = req.body;

        if (
            (typeof username !== "string" && typeof email !== "string") ||
            typeof password !== "string" ||
            (!username && !email) ||
            !password
        ) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        const identifier = (username || email || "").toLowerCase().trim();

        if (identifier.length > 254 || password.length > 72) {
            return res.status(401).json({
                message: "Invalid username or password",
            });
        }

        const user = await User.findOne({
            $or: [{email: identifier}, {username: identifier}]
        }).select("+password");
            
        // check if the user exist and check the bcrypt hash
        const isMatch  =  user ? await user.comparePassword(password) : false;

            if(!user || !isMatch){
                return res.status(401).json({
                    message: "Invalid username or password"
                })
            }
        
        const token = signAccessToken(user);
        setAccessTokenCookie(res, token);

        void recordAuditLog(req, {
          action: "login",
          actor: { id: user._id, username: user.username, role: user.role },
        });

        // password is correct
        res.status(200).json({
            message: "Login successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                department: user.department,
                privileges: effectivePrivileges(user),
            }
        });
    }catch(e){
        
        console.error("Login failed" , e);
        
        return res.status(500).json({
            message: "Internal Server Error",
        });
        
    }
} 



const createUserByAdmin = async (req, res) => {
    try {
        const { username, email, password, department, role, status } = req.body;

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({ message: "Username, email, and password are required" });
        }

        const requestedRole = String(role || "engineer").toLowerCase().trim();

        if (
          req.user.role !== "admin" &&
          !["engineer", "team_leader"].includes(requestedRole)
        ) {
          return res.status(403).json({
            message: "Only an admin can create supervisor or admin accounts",
          });
        }

        const usernameNorm = username.toLowerCase().trim();
        const emailNorm = email.toLowerCase().trim();

        const existing = await User.findOne({
            $or: [{ email: emailNorm }, { username: usernameNorm }],
        });

        if (existing) {
            return res.status(409).json({ message: "User already exists" });
        }

        const user = await User.create({
            username: usernameNorm,
            email: emailNorm,
            password,
            department: department?.trim() || "Unassigned",
            role: requestedRole,
            status: status || "employed",
        });

        void recordAuditLog(req, { action: "user_created" });

        return res.status(201).json({
            message: "User created successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                department: user.department,
                status: user.status,
                privileges: effectivePrivileges(user),
            },
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "User already exists" });
        }
        console.error("createUserByAdmin error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const getUsersAll = async(req, res) => {
    
    try{
        const allUsers = await User.find()
            .select("username email role department status privileges createdAt")
            .lean();

         return res.status(200).json(
            allUsers.map((entry) => ({
                ...entry,
                privileges: effectivePrivileges(entry),
            }))
         );

    }catch(e){
        console.error("Error:" ,e);
        return res.status(500).json({
            message: `Internal Server Error `
        })
    }
}

const getTeamLeaders = async (req, res) => {
  try {
    const leaders = await User.find({ role: "team_leader" })
      .select("username email role department")
      .sort({ username: 1 })
      .lean();

    return res.status(200).json(leaders);
  } catch {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


const updateUserByID = async (req, res) => {
    
    try{
        
        if(!req.body || Object.keys(req.body).length === 0){
            return res.status(400).json({
                message: `No data provided`
            })
        }
        // to prevent mass assigment
        const { username , email, department, role, status } = req.body;

        const privilegedFields = ["department", "role", "status"];
        const wantsPrivileged = privilegedFields.some(
            (field) => req.body[field] !== undefined,
        );

        if (wantsPrivileged && req.user.role !== "admin") {
            return res.status(403).json({
                message: "Only an admin can change department, role, or status",
            });
        }

        const existingUser = await User.findById(req.params.id);
        if (!existingUser) {
            return res.status(404).json({
                message: `User not found`
            });
        }

        const updateData = {};

        if (username !== undefined && typeof username !== "string") {
            return res.status(400).json({ message: "Invalid username" });
        }
        if (email !== undefined && typeof email !== "string") {
            return res.status(400).json({ message: "Invalid email" });
        }

        if(username){
            updateData.username = username.toLowerCase().trim();
        }
        if(email){
            updateData.email = email.toLowerCase().trim();
        }

        if (department !== undefined) {
            updateData.department =
                typeof department === "string" && department.trim()
                    ? department.trim()
                    : "Unassigned";
        }

        if (role !== undefined) {
            updateData.role = String(role).toLowerCase().trim();
        }

        if (status !== undefined) {
            updateData.status = String(status).toLowerCase().trim();
        }

        // check the keys if it been updated
        if(Object.keys(updateData).length === 0){
            return res.status(400).json({
                message: `Only username, email, department, role, and status can be updated here`
            })
        }

        const updateOperation = { $set: updateData };

        // When the role changes, drop stored privilege overrides so they
        // re-inherit the new role's defaults.
        if (updateData.role && updateData.role !== existingUser.role) {
            updateOperation.$unset = Object.fromEntries(
                PRIVILEGE_KEYS.map((key) => [`privileges.${key}`, ""]),
            );
        }

        const userToUpdate = await User.findByIdAndUpdate(
            req.params.id,
            updateOperation,
            { new: true, runValidators: true },
        ).select("username email role department status privileges createdAt");

        if (!userToUpdate) {
            return res.status(404).json({
                message: `User not found`
            });
        }

        void recordAuditLog(req, { action: "user_updated" });

        const updated = userToUpdate.toObject();
        res.status(200).json({
            message: "User updated successfully",
            userToUpdate: {
                ...updated,
                privileges: effectivePrivileges(userToUpdate),
            },
        });
        
    }catch(e){
        if(e.name === "CastError"){
             return res.status(400).json({ message: `Invalid user ID format` });
        }
        if(e.name === "ValidationError"){
            return res.status(400).json({ message: e.message});
        }
        if(e.code === 11000){
            return res.status(400).json({
                message: `Username or email already exist`
            });
        }
        console.error("updateUserById: failed " , e);
        return res.status(500).json({
            message: `Internal Server Error`
        });
    }
}

const deleteUserByID = async(req, res) => {
    
    try{


        if(req.user.id === req.params.id){
            return res.status(400).json({message: "You cant delete your own account"})
        }

        const deleted = await User.findByIdAndDelete(req.params.id);

            if(!deleted){
                return res.status(404).json({
                    message: 'User not found'
                });
            }

        void recordAuditLog(req, { action: "user_deleted" });

        return res.status(200).json({
            message: "User successfully deleted"
        });

    }catch(error){
        if(error.name === "CastError"){
            return res.status(400).json({ message: "Invalid user ID format" });
        }
        console.error("deleteUserByID failed:", error);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
}

const logoutUser = (req ,res ) => {
    void recordAuditLog(req, { action: "logout" });
    clearAccessTokenCookie(res);
    return res.status(200).json({message: "Logged out"})
}

// get the curr user
const getCurrentUser = (req, res) => {
    return res.status(200).json({user: req.user})
}

const updatePrivilegesByID = async (req, res) => {
  try {
    const existingUser = await User.findById(req.params.id);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (existingUser.role === "admin") {
      return res.status(400).json({
        message: "Admin privileges cannot be changed",
      });
    }

    const incoming =
      req.body?.privileges && typeof req.body.privileges === "object"
        ? req.body.privileges
        : req.body || {};

    const updates = {};
    for (const key of PRIVILEGE_KEYS) {
      if (typeof incoming[key] === "boolean") {
        updates[`privileges.${key}`] = incoming[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Provide at least one privilege boolean",
      });
    }

    const userToUpdate = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("username email role department status privileges createdAt");

    if (!userToUpdate) {
      return res.status(404).json({ message: "User not found" });
    }

    void recordAuditLog(req, { action: "privileges_updated" });

    return res.status(200).json({
      message: "Privileges updated successfully",
      userToUpdate: {
        ...userToUpdate.toObject(),
        privileges: effectivePrivileges(userToUpdate),
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user ID format" });
    }
    console.error("updatePrivilegesByID failed:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export { registerUser ,loginUser , getUsersAll , getTeamLeaders, updateUserByID, deleteUserByID , logoutUser, getCurrentUser, createUserByAdmin, updatePrivilegesByID};