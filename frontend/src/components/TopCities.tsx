import type { CityStat } from "../services/statsService";

type Props = {
  cities: CityStat[];
};

function TopCities({ cities }: Props) {
  const max = Math.max(...cities.map((city) => city.count), 1);

  return (
    <section className="cities-panel">
      <div className="section-heading">
        <span>GEOGRAPHY</span>
        <h2>Where KINDA lives.</h2>
      </div>

      <div className="city-list">
        {cities.map((city) => (
          <div className="city-row" key={city.city}>
            <div className="city-info">
              <span>{city.city}</span>
              <small>{city.count} users</small>
            </div>

            <div className="city-bar">
              <div
                style={{
                  width: `${(city.count / max) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TopCities;