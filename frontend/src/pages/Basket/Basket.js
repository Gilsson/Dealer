import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { usePage } from '../usePage';
import './Basket.css';
import Loader from '../../components/Loader/Loader';

const API_URL = "http://localhost:3001";

const Basket = () => {
    const [basketItems, setBasketItems] = useState([]);
    const [selectedCars, setSelectedCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentPage, nextPage, prevPage, goToPage } = usePage('basket');
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 4;
    const nav = useNavigate();

    useEffect(() => {
        const fetchBasketItems = async () => {
            try {
                const response = await userApi.get(`${API_URL}/basket/list`, {
                    withCredentials: true,
                    params: { page: currentPage, limit: itemsPerPage },
                });
                setBasketItems(response.data.items || []);
                setTotalPages(response.data.totalPages || 0);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching basket items:', error);
                setLoading(false);
                nav('/');
            }
        };
        fetchBasketItems();
    }, [currentPage, nav]);

    const toggleSelectCar = (car) => {
        setSelectedCars((prevSelected) => {
            const exists = prevSelected.find((item) => item.car_id === car.car_id);
            if (exists) {
                return prevSelected.filter((item) => item.car_id !== car.car_id);
            }
            return [...prevSelected, { ...car, selectedAmount: 1 }];
        });
    };

    const updateSelectedAmount = (carId, amount) => {
        setSelectedCars((prevSelected) =>
            prevSelected.map((item) =>
                item.car_id === carId ? { ...item, selectedAmount: amount } : item
            )
        );
    };

    const handleAddToOrder = async () => {
        if (selectedCars.length === 0) {
            toast.error('No cars selected.');
            return;
        }
        try {
            const orderResp = await userApi.post(`${API_URL}/orders`, {}, { withCredentials: true });
            if (orderResp.status >= 200 && orderResp.status < 400) {
                const { id: order_id } = orderResp.data;
                for (const car of selectedCars) {
                    await userApi.post(
                        `${API_URL}/orders/add_car`,
                        { order_id, car_id: car.car_id, amount: car.selectedAmount },
                        { withCredentials: true }
                    );
                }
                for (const car of selectedCars) {
                    for (let i = 0; i < car.selectedAmount; ++i) {
                        await userApi.delete(`${API_URL}/basket/list/${car.car_id}`, { withCredentials: true });
                    }
                }
                setSelectedCars([]);
                toast.success('Order created successfully!');
                nav('/orders');
            } else {
                toast.error('Failed to create order.');
            }
        } catch (error) {
            console.error('Error creating order:', error);
            toast.error('Failed to create order.');
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="basket-page">
            <h2>Your Basket</h2>
            <div className="basket-layout">
                <div className="basket-items-column">
                    {basketItems.length === 0 ? (
                        <p>Your basket is empty.</p>
                    ) : (
                        basketItems.map((item) => {
                            const isSelected = selectedCars.some((car) => car.car_id === item.car_id);
                            return (
                                <div className="basket-item" key={item.car_id}>
                                    <img src={item.images[0]?.image_url} alt={item.model_name} className="item-image" />
                                    <div className="item-info">
                                        <h5>{item.brand_name} {item.model_name}</h5>
                                        <p><strong>In Basket:</strong> {item.amount} units</p>
                                        <p><strong>Available:</strong> {item.total_amount} units</p>
                                    </div>
                                    <div className="item-actions">
                                        <button className={`btn ${isSelected ? 'btn-danger' : 'btn-secondary'}`} onClick={() => toggleSelectCar(item)}>
                                            {isSelected ? 'Deselect' : 'Select'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                     {totalPages > 1 && (
                        <div className="pagination-container">
                            <button className="pagination-btn" onClick={prevPage} disabled={currentPage === 1}>Prev</button>
                            {[...Array(totalPages)].map((_, index) => (
                                <button key={index + 1} className={`pagination-btn ${index + 1 === currentPage ? 'active' : ''}`} onClick={() => goToPage(index + 1)}>
                                    {index + 1}
                                </button>
                            ))}
                            <button className="pagination-btn" onClick={nextPage} disabled={currentPage === totalPages}>Next</button>
                        </div>
                    )}
                </div>

                <div className="summary-column">
                    {selectedCars.length > 0 && (
                        <div className="order-summary">
                            <h3>Order Summary</h3>
                            <div className="summary-list">
                                {selectedCars.map((car) => (
                                    <div key={car.car_id} className="summary-item">
                                        <span>{car.brand_name} {car.model_name}</span>
                                        <input
                                            type="number"
                                            min="1"
                                            max={Math.min(car.amount, car.total_amount)}
                                            value={car.selectedAmount}
                                            onChange={(e) => updateSelectedAmount(car.car_id, Number(e.target.value))}
                                            className="amount-input"
                                        />
                                    </div>
                                ))}
                            </div>
                            <button className="btn btn-primary" style={{width: '100%'}} onClick={handleAddToOrder}>
                                Create Order
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Basket;