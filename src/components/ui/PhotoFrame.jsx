import { CameraIcon } from '../icons/Icons'
import { STORE } from '../../data/site'
import './PhotoFrame.css'

// Marco en arco para la foto del local. Sin foto muestra un espacio reservado.
export default function PhotoFrame({ className = '', label = 'Foto del local' }) {
  return (
    <div className={`photo arch ${className}`.trim()}>
      {STORE.photo ? (
        <img className="photo__img" src={STORE.photo} alt={STORE.photoAlt} loading="lazy" />
      ) : (
        <div className="photo__empty" role="img" aria-label="Espacio para la foto del local">
          <CameraIcon className="photo__icon" />
          <span>{label}</span>
        </div>
      )}
    </div>
  )
}
