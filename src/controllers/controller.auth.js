import prisma from '../../database/db.config.js'

export async function register(req, res) {
  const { username, first_name, last_name, email, password } = req.body;

  if(!username && !email){
    return res.status(400).json({
        message: "Username and Email are required"
    });
  }

  const isRegisteredAlready = await prisma.user.findFirst({
    where: {
      OR : [
        {username},
        {email}
      ]
    }
  })

  if(isRegisteredAlready){
    return res.status(401).json({
      message: "User already exists"
    })
  }

  const registerUser = await prisma.user.create({
    data: {
      username,
      first_name,
      last_name,
      email,
      password
    }
  })

  return res.status(200).json({
    message: "User Registered Successfully",
    user: registerUser
  })
}
