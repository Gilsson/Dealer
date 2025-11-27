import React from "react";
import Slider from "react-slick";
import "./Slider.css"
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const CarSlider = ({ images }) => {
  const settings = {
    dots: true, 
    infinite: true, 
    slidesToShow: 1, 
    slidesToScroll: 1, 
    adaptiveHeight: true, 
    autoplay: true,
    speed: 500,
    autoplaySpeed: 2000,
  };

  return (
    <div className="car-slider">
      <Slider {...settings}>
        {images.map((img, index) => (
          <div key={index}>
            <img
              src={img.image_url}
              alt={`Car Image ${index + 1}`}
            />
            <p>{img.description}</p>
          </div>
        ))}
      </Slider>
      </div>
  );
};

export default CarSlider;
