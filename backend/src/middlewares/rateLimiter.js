import ratelimit from "../config/upstash.js";


const rateLimiter = async (req, res, next) => {
    // Skip Upstash rate limiting if the credentials aren't configured.
    // This is useful for local development or testing environments where Upstash isn't setup.
    if(!ratelimit){
        return next();
    }


    try{
        // Use the client's IP address as the rate-limiting identifier. This is a common practice to prevent abuse from a single source.
        const identifier = req.ip;

        const { success } = await ratelimit.limit(identifier);


        if (!success){
            return res.status(429).json({ 
                success: false,
                message: "Too many requests, Please try after some time." 
            });
        }

        return next();
    }catch(error){
        console.error(`Error in rateLimiter: ${error.message}`);
        // res.status(500).json({ message: "Internal Server Error" });
        // Dont send a response and then call next(error).
        // Pass the error to the centralized Express error handler middleware for consistent error handling across the application.
        return next(error);
    }
}

export default rateLimiter;