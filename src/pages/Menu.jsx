// src/pages/Menu.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { menuApi } from '../services/api';

export default function Menu() {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const categories = [
    'All',
    'Appetizers',
    'Mains',
    'Snacks',
    'Sandwiches',
    'Coffees',
    'Desserts',
    'Beverages'
  ];
  const dietaryOptions = ['All', 'Vegetarian', 'Gluten-Free', 'Vegan', 'Chef Special'];

  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await menuApi.getAll();
        if (res && res.success && res.items) {
          setMenuItems(res.items);
        } else {
          setMenuItems([]);
        }
      } catch (err) {
        console.error('Database Menu load error:', err);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, []);

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    let matchesDietary = true;
    if (dietaryFilter === 'Chef Special') {
      matchesDietary = !!item.isSpecial;
    } else if (dietaryFilter !== 'All') {
      matchesDietary = item.dietary && item.dietary.includes(dietaryFilter);
    }
    return matchesCategory && matchesDietary;
  });

  const handleReserveWithDish = (item) => {
    navigate('/reserve', {
      state: {
        specialNote: `Guest interested in: ${item.name} (${item.category})`
      }
    });
  };

  return (
    <div className="menu-page-container">
      {/* Hero Banner */}
      <section className="menu-hero">
        <div className="menu-hero-badge">✨ Royal Indian Heritage & Clay Oven Tandoor</div>
        <h1 className="menu-hero-title">Royal Indian Flavours & Refreshments</h1>
        <p className="menu-hero-subtitle">
          Slow-cooked handi curries, clay-tandoor smoked kebabs, fragrant Awadhi biryanis, and artisanal Indian desserts crafted with authentic heritage spices.
        </p>

        <div className="menu-cta-row">
          <Link to="/reserve" className="btn btn-primary btn-lg">
            🍽️ Reserve a Table
          </Link>
          <a href="#menu-catalog" className="btn btn-outline btn-lg">
            📜 Explore Selections
          </a>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div id="menu-catalog" className="menu-filter-section">
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'All' && '🌟 '}
              {cat === 'Appetizers' && '🍢 '}
              {cat === 'Mains' && '🍛 '}
              {cat === 'Snacks' && '🥟 '}
              {cat === 'Sandwiches' && '🥪 '}
              {cat === 'Coffees' && '☕ '}
              {cat === 'Desserts' && '🍨 '}
              {cat === 'Beverages' && '🫖 '}
              {cat}
            </button>
          ))}
        </div>

        <div className="dietary-pills">
          <span className="dietary-label">Filter Dietary:</span>
          {dietaryOptions.map((diet) => (
            <button
              key={diet}
              className={`dietary-pill ${dietaryFilter === diet ? 'active' : ''}`}
              onClick={() => setDietaryFilter(diet)}
            >
              {diet === 'All' && 'Show All'}
              {diet === 'Vegetarian' && '🌱 Vegetarian'}
              {diet === 'Gluten-Free' && '🌾 Gluten-Free'}
              {diet === 'Vegan' && '🌿 Vegan'}
              {diet === 'Chef Special' && '🔥 Chef’s Signature'}
            </button>
          ))}
        </div>
      </div>

      {/* Dishes Grid */}
      <div className="menu-grid">
        {loading ? (
          <div className="menu-loading">Loading fresh kitchen offerings...</div>
        ) : filteredItems.length === 0 ? (
          <div className="menu-empty">
            <p>No dishes match your selected filter.</p>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSelectedCategory('All');
                setDietaryFilter('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredItems.map((dish) => (
            <div key={dish.id} className="menu-card">
              <div className="menu-card-header">
                <div>
                  <div className="dish-category-tag">{dish.category}</div>
                  <h3 className="dish-title">{dish.name}</h3>
                </div>
                <div className="dish-price">₹{dish.price}</div>
              </div>

              <p className="dish-desc">{dish.description}</p>

              <div className="dish-badges">
                {dish.isSpecial && <span className="special-badge">⭐ Chef Signature</span>}
                {dish.dietary &&
                  dish.dietary.map((tag) => (
                    <span key={tag} className="tag-badge">
                      {tag === 'Vegetarian' ? '🌱 ' : tag === 'Gluten-Free' ? '🌾 ' : '🌿 '}
                      {tag}
                    </span>
                  ))}
                {dish.calories && <span className="cal-badge">{dish.calories}</span>}
              </div>

              <div className="dish-card-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => handleReserveWithDish(dish)}
                >
                  Book Table for this Dish →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reservation Callout Card */}
      <section className="menu-reservation-callout">
        <div className="callout-inner">
          <div className="callout-content">
            <h2>Ready for an Unforgettable Evening?</h2>
            <p>
              Pairing dinners, intimate candlelit window seats, and private cellar tastings available daily from 17:00.
            </p>
          </div>
          <Link to="/reserve" className="btn btn-primary btn-lg">
            Make a Reservation Now
          </Link>
        </div>
      </section>
    </div>
  );
}
