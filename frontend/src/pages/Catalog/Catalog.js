import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import { Link } from 'react-router-dom';
import { usePage } from '../usePage';
import './Catalog.css';
import Loader from "../../components/Loader/Loader";
import { toast } from 'sonner';

const API_URL = "http://localhost:3001";

const Catalog = ({ isAdmin }) => {
  const [catalogItems, setCatalogItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentPage, nextPage, prevPage, goToPage } = usePage('catalog');
  const [totalPages, setTotalPages] = useState(0);
  const [sortOption, setSortOption] = useState("price");
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const itemsPerPage = 4;

  useEffect(() => {
    const fetchCatalogItems = async () => {
      setLoading(true);
      try {
        const response = await userApi.get(`${API_URL}/cars/`, {
          params: {
            page: currentPage, limit: itemsPerPage, sort: sortOption,
            direction: sortOrder, search: submittedQuery,
          },
        });
        setCatalogItems(response.data.items || []);
        setTotalPages(response.data.totalPages || 0);
      } catch (error) {
        console.error('Error fetching cars items:', error);
      }
      setLoading(false);
    };
    fetchCatalogItems();
  }, [currentPage, sortOption, submittedQuery, sortOrder]);

  const handleAddToBasket = async (carId) => {
try {
    const { id } = localStorage.getItem('user');
    const { data } = await userApi.get(`${API_URL}/basket/id`, {
    withCredentials: true,
    params: {
    user_id: id,
    },
    });
    await userApi.post(
    `${API_URL}/basket/list`,
    { basket_id: data.id, car_id: carId, amount: 1 },
    { withCredentials: true }
    );
    toast.success("Car added to basket!");
    } catch (error) {
    console.error('Error adding car to basket:', error);
    toast.error("Could not add to basket.");
    }
};
  
  const handleSortChange = (e) => setSortOption(e.target.value);
  const toggleSortOrder = () => setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  const handleSearchChange = (e) => setSearchQuery(e.target.value);

  const handleSearchSubmit = () => {
    goToPage(1);
    setSubmittedQuery(searchQuery);
  };
  const handleSearchReset = () => {
    goToPage(1);
    setSearchQuery("");
    setSubmittedQuery("");
  };

  if (loading) return <Loader />;

  return (
    <div className="catalog-page">
      <div className="catalog-header">
        <h2>Catalog</h2>
        <div className="controls-wrapper">
          <div className="sort-container">
            <label htmlFor="sort">Sort by:</label>
            <select id="sort" className="sort-select" value={sortOption} onChange={handleSortChange}>
              <option value="price">Price</option>
              <option value="discounted_price">Discounted Price</option>
              <option value="year">Year</option>
              <option value="brand_name">Brand Name</option>
            </select>
            <button className="btn btn-secondary" onClick={toggleSortOrder}>
              {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
            </button>
          </div>
          <div className="search-container">
            <input type="text" className="search-input" placeholder="Search by model..." value={searchQuery} onChange={handleSearchChange} />
            <button className="btn btn-primary" onClick={handleSearchSubmit}>Search</button>
            <button className="btn btn-danger" onClick={handleSearchReset}>Reset</button>
          </div>
        </div>
      </div>

      {catalogItems.length === 0 ? (
        <p>No items match your criteria.</p>
      ) : (
        <div className="car-grid">
    {catalogItems.map((item) => (
        <div className={`car-card ${item.amount === 0 ? 'out-of-stock' : ''}`} key={item.car_id}>
            <div className="card-image-container">
                <img src={item.images[0]?.image_url} className="card-img" alt={item.images[0]?.description} />
                {item.amount === 0 && (
                    <div className="out-of-stock-overlay">Out of Stock</div>
                )}
            </div>
            <div className="card-content">
                <h5 className="card-title">{item.brand_name} {item.model_name}</h5>
                <div className="card-price">
                    {+item.discount ? (
                        <>
                            <span className="original-price">${Math.floor(item.price)}</span>
                            <span className="discounted-price">${Math.floor(item.discounted_price)}</span>
                        </>
                    ) : (
                        <span>${Math.floor(item.price)}</span>
                    )}
                </div>

                {}
                <div className="card-details">
                    <div className="detail-item">
                        <strong>Year</strong>
                        <span>{item.year}</span>
                    </div>
                    <div className="detail-item">
                        <strong>Available</strong>
                        <span>{item.amount} units</span>
                    </div>
                </div>

                <div className="card-actions">
                    {!isAdmin &&
                        <button className="btn btn-primary" disabled={item.amount === 0} onClick={() => handleAddToBasket(item.car_id)}>
                            Add to Basket
                        </button>
                    }
                    <Link to={`/car/${item.car_id}`} className="btn btn-secondary">
                        Details
                    </Link>
                </div>
            </div>
        </div>
    ))}
</div>
      )}

      <div className="pagination">
        <button className="pagination-button" onClick={prevPage} disabled={currentPage === 1}>Prev</button>
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index + 1}
            className={`pagination-button ${index + 1 === currentPage ? 'active' : ''}`}
            onClick={() => goToPage(index + 1)}
          >
            {index + 1}
          </button>
        ))}
        <button className="pagination-button" onClick={nextPage} disabled={currentPage === totalPages}>Next</button>
      </div>
    </div>
  );
};

export default Catalog;