import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userApi } from '../axios_config';
import CarSlider from '../../components/Slider/Slider';
import { useAuth } from '../AuthContext/AuthContext';
import './CarDetails.css';
import { toast } from 'sonner';
import Loader from '../../components/Loader/Loader';

const API_URL = "http://localhost:3001";

const CarDetails = () => {
    const { isAdmin } = useAuth();
    const { carId } = useParams();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCarDetails = async () => {
            try {
                const { data } = await userApi.get(`${API_URL}/cars/${carId}`);
                setCar(data);
            } catch (error) {
                console.error('Error fetching car details:', error);
                toast.error("Could not load car details.");
            } finally {
                setLoading(false);
            }
        };

        fetchCarDetails();
    }, [carId]);

    const addToBasket = async (carId) => {
try {
  const {id} = localStorage.getItem('user')
  const {data} = await userApi.get(`${API_URL}/basket/id`, {
  withCredentials: true,
  params: {
  user_id: id,
  },
  });
  console.log(carId);
  const res = await userApi.post(
  `${API_URL}/basket/list`,
  { basket_id: data.id, car_id: carId, amount: 1 },
  { withCredentials: true }
  );
  console.log(res)
  toast.success('Car added to basket successfully!');
  } catch (error) {
  console.error('Error adding to basket:', error);
  toast.error('Failed to add car to basket.');
  }
};

    if (loading) return <Loader />;
    if (!car) return <div className="car-details-page"><p>Car not found.</p></div>;

    return (
        <div className="car-details-page">
            <Link to="/catalog" className="back-link">← Back to Catalog</Link>
            
            <div className="details-grid">
                <div className="slider-column">
                    <CarSlider images={car.images} />
                </div>

                <div className="info-column">
                    <h2 className="car-title">{car.brand_name} {car.model_name}</h2>

                    {car.amount > 0 ? (
                        <span className="stock-badge in-stock">In Stock</span>
                    ) : (
                        <span className="stock-badge out-of-stock">Out of Stock</span>
                    )}

                    <div className="car-price">
                        {car.discounted_price && +car.discount > 0 ? (
                            <>
                                <span className="original-price">${Math.floor(car.price)}</span>
                                <span className="discounted-price">${Math.floor(car.discounted_price)}</span>
                            </>
                        ) : (
                            <span>${Math.floor(car.price)}</span>
                        )}
                    </div>

                    <div className="spec-grid">
                        <div className="spec-item">
                            <strong>Year</strong>
                            <span>{car.year}</span>
                        </div>
                        <div className="spec-item">
                            <strong>Available</strong>
                            <span>{car.amount} units</span>
                        </div>
                    </div>

                    <div className="action-buttons">
                        {!isAdmin && (
                            <button 
                                className="btn btn-primary" 
                                disabled={car.amount === 0} 
                                onClick={() => addToBasket(car.car_id)}
                            >
                                Add to Basket
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CarDetails;