import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

// The signing secret must never be committed: this repository is public, so a
// literal here is readable by anyone and lets them mint a token for any user.
const SECRET = process.env.JWT_SECRET

if (!SECRET) {
    throw new Error('JWT_SECRET is not set. Refusing to start without a signing secret.')
}

const auth = async (req, res, next) => {
    try {
        const header = req.headers.authorization

        // Previously this read .split(" ") off a possibly-absent header, so a
        // request with no Authorization threw instead of being rejected.
        if (!header?.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Missing bearer token' })
        }

        const token = header.split(" ")[1]
        const isCustomAuth = token.length < 500

        let decodeData;

        //If token is custom token do this
        if(token && isCustomAuth) {
            decodeData = jwt.verify(token, SECRET)

            req.userId = decodeData?.id

        } else {
            //Else of token is google token then do this
            decodeData = jwt.verify(token, { algorithms: ['RS256'] })

            req.userId = decodeData?.sub
        }

        next()

    } catch (error) {
        // Previously this logged and fell through without responding or calling
        // next(), leaving the request hanging until the client timed out.
        return res.status(401).json({ message: 'Invalid or expired token' })
    }
}

export default auth