import { useEffect, useState } from "react";

const heroAds = [
  {
    title: "Early learning books",
    offer: "Starting ₹59",
    subtitle: "Fast delivery on kids books and school essentials",
    image:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc",
  },
  {
    title: "Upgrade your workspace",
    offer: "Up to 40% off",
    subtitle: "Laptops, chairs, desks and accessories",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
  },
  {
    title: "Home essentials sale",
    offer: "Starting ₹99",
    subtitle: "Kitchen, cleaning, decor and daily needs",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba",
  },
];

const promoCards = [
  {
    title: "Appliances for your home",
    offer: "Up to 55% off",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758",
  },
  {
    title: "Revamp your home in style",
    offer: "Decor from ₹199",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace",
  },
  {
    title: "Deals on electronics",
    offer: "Best offers today",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661",
  },
  {
    title: "Fashion and footwear",
    offer: "Min. 40% off",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b",
  },
];

const AdBanner = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroAds.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const activeAd = heroAds[activeIndex];

  return (
    <section className="ads-section">
      <div
        className="hero-ad"
        style={{ backgroundImage: `url(${activeAd.image})` }}
      >
        <div className="hero-ad-content">
          <p>{activeAd.title}</p>
          <h2>{activeAd.offer}</h2>
          <span>{activeAd.subtitle}</span>
        </div>

        <div className="hero-dots">
          {heroAds.map((_, index) => (
            <button
              key={index}
              className={activeIndex === index ? "active-dot" : ""}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </div>

      <div className="promo-grid">
        {promoCards.map((card) => (
          <div className="promo-card" key={card.title}>
            <h3>{card.title}</h3>
            <img src={card.image} alt={card.title} />
            <p>{card.offer}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AdBanner;