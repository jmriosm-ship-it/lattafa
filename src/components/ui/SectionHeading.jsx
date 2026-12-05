import Ornament from './Ornament'
import './SectionHeading.css'

// Encabezado centrado con divisor ornamental (C).
export default function SectionHeading({ eyebrow, title, as: Tag = 'h2', ornament = true }) {
  return (
    <div className="section__head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className="heading">{title}</Tag>
      {ornament && <Ornament />}
    </div>
  )
}
