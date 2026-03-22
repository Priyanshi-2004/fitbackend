import { supabase, supabaseAdmin } from '../config/supabaseClient.js'

// REGISTER
export const register = async (req, res) => {
  const { email, password, firstName, lastName } = req.body

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  })

  if (error) return res.status(400).json({ error: error.message })

  await supabaseAdmin.from('profiles').insert({
    id: data.user.id,
    email,
    first_name: firstName,
    last_name: lastName
  })

  res.json({ message: "User created" })
}

// LOGIN
export const login = async (req, res) => {
  const { email, password } = req.body

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) return res.status(400).json({ error: error.message })

  res.json({ session: data.session })
}

// GET PROFILE
export const getProfile = async (req, res) => {
  const userId = req.user?.id

  if (!userId) return res.status(401).json({ error: 'Unauthorized' })

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, email, first_name, last_name, role, created_at')
    .eq('id', userId)
    .single()

  if (error) return res.status(404).json({ error: error.message })

  res.json({ profile: data })
}

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
  const userId = req.user?.id
  const { first_name, last_name, email, role } = req.body

  if (!userId) return res.status(401).json({ error: 'Unauthorized' })

  const updates = {}
  if (first_name !== undefined) updates.first_name = first_name
  if (last_name !== undefined) updates.last_name = last_name
  if (email !== undefined) updates.email = email
  if (role !== undefined) updates.role = role

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No updatable fields provided' })
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .single()

  if (error) return res.status(400).json({ error: error.message })

  res.json({ profile: data, message: 'Profile updated' })
}