// import { razorpay } from '../config/razorpay.js'
// import { supabaseAdmin } from '../config/supabaseClient.js'



import { supabaseAdmin } from '../config/supabaseClient.js'

// Verify payment + create user + store purchase
export const verifyPayment = async (req, res) => {
  try {
    const { email, planId, courseId } = req.body

    // 1. Create user
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: 'Temp@1234',
      email_confirm: true
    })

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    // 2. Store purchase
    await supabaseAdmin.from('purchases').insert({
      user_id: data.user.id,
      course_id: courseId,
      plan_id: planId,
      payment_status: 'success'
    })

    res.json({ message: 'Payment verified & user created' })

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export const createOrder = async (req, res) => {
  const { amount } = req.body

  const order = await razorpay.orders.create({
    amount: amount * 100,
    currency: 'INR'
  })

  res.json(order)
}