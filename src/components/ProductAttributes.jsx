export default function ProductAttributes({
  burnTime,
  waxType,
  vesselMaterial,
  weight,
  scentIntensity,
  scents,
}) {
  return (
    <div className="product-attributes">
      <h3>Product Details</h3>

      {scents && scents.length > 0 && (
        <div className="attribute">
          <span className="attribute__label">Scent Notes</span>
          <div className="attribute__value scent-notes">
            {scents.map((scent, i) => (
              <span key={i} className="scent-note">
                {scent}
              </span>
            ))}
          </div>
        </div>
      )}

      {scentIntensity && (
        <div className="attribute">
          <span className="attribute__label">Scent Intensity</span>
          <div className="attribute__value">
            <div className="intensity-meter">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`intensity-bar ${i <= scentIntensity ? 'active' : ''}`}
                />
              ))}
            </div>
            <span className="intensity-label">
              {scentIntensity === 1 ? 'Mild' : scentIntensity === 2 ? 'Medium' : 'Strong'}
            </span>
          </div>
        </div>
      )}

      {burnTime && (
        <div className="attribute">
          <span className="attribute__label">Burn Time</span>
          <span className="attribute__value">{burnTime} hours</span>
        </div>
      )}

      {waxType && (
        <div className="attribute">
          <span className="attribute__label">Wax Type</span>
          <span className="attribute__value">{waxType}</span>
        </div>
      )}

      {vesselMaterial && (
        <div className="attribute">
          <span className="attribute__label">Vessel</span>
          <span className="attribute__value">{vesselMaterial}</span>
        </div>
      )}

      {weight && (
        <div className="attribute">
          <span className="attribute__label">Weight</span>
          <span className="attribute__value">{weight}g</span>
        </div>
      )}
    </div>
  );
}
