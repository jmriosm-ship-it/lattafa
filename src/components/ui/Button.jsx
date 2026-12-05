import './Button.css'

/**
 * variant: 'gold' | 'ghost' | 'outline'
 * size:    'md' | 'sm'
 * Si recibe `href` renderiza un <a>, si no un <button>.
 */
export default function Button({ variant = 'gold', size = 'md', href, external, className = '', children, ...rest }) {
  const classes = `btn btn--${variant} btn--${size} ${className}`.trim()

  if (href) {
    const extra = external ? { target: '_blank', rel: 'noreferrer' } : {}
    return <a className={classes} href={href} {...extra} {...rest}>{children}</a>
  }
  return <button className={classes} type="button" {...rest}>{children}</button>
}
