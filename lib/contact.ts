export const contactLimits = { name: 120, email: 254, message: 5000 }
export type ContactField = keyof typeof contactLimits
export type ContactFields = Record<ContactField, string>
export const contactFields: ContactField[] = ['name', 'email', 'message']

export function validateContact(data: ContactFields) {
  const errors: Partial<Record<ContactField, string>> = {}
  for (const field of contactFields) {
    const value = data[field].trim()
    if (!value) errors[field] = `Enter your ${field}.`
    else if (value.length > contactLimits[field]) errors[field] = `Use ${contactLimits[field]} characters or fewer.`
    else if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors.email = 'Enter a valid email address.'
  }
  return errors
}
