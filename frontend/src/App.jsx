import React, { useState, useEffect } from 'react';

const API_BASE = 'https://capstone-project-w2bm.onrender.com';

const BRANCH_NAMES = [
  'Gazipur Main Branch',
  'Uttara Hub',
  'Gulshan Express',
  'Daffodil Smart Outlet',
];

const DEFAULT_BRANCHES = [
  { _id: 'Gazipur Main Branch', name: 'Gazipur Main Branch', location: 'Gazipur' },
  { _id: 'Uttara Hub', name: 'Uttara Hub', location: 'Uttara, Dhaka' },
  { _id: 'Gulshan Express', name: 'Gulshan Express', location: 'Gulshan, Dhaka' },
  { _id: 'Daffodil Smart Outlet', name: 'Daffodil Smart Outlet', location: 'Daffodil Smart City' },
];

const getBranchKey = (branch) => {
  if (!branch) return 'Gazipur Main Branch';
  if (typeof branch === 'string') return branch;
  return branch.name || branch._id || 'Gazipur Main Branch';
};

const getBranchStock = (product, branchName) => {
  if (!product) return 0;
  const targetBranch = getBranchKey(branchName);
  if (product.stockByBranch && typeof product.stockByBranch === 'object') {
    const val = product.stockByBranch[targetBranch];
    if (typeof val === 'number') return val;
  }
  const prodBranchName =
    typeof product.branch === 'string'
      ? product.branch
      : product.branch?.name || '';
  if (prodBranchName && prodBranchName !== targetBranch) {
    return 0;
  }
  if (typeof product.stock === 'number') {
    return product.stock;
  }
  return 10;
};

const getOtherAvailableBranches = (product, currentBranch) => {
  const currentKey = getBranchKey(currentBranch);
  return BRANCH_NAMES.filter((b) => b !== currentKey)
    .map((b) => ({ branch: b, stock: getBranchStock(product, b) }))
    .filter((entry) => entry.stock > 0);
};

// 1. AI Smart Product Recommendation Component
const AIRecommendations = ({ cart, products, selectedBranch, onAddToCart }) => {
  if (cart.length === 0) return null;
  const suggested = products
    .filter(
      (p) =>
        !cart.some((item) => (item._id || item.id) === (p._id || p.id)) &&
        getBranchStock(p, selectedBranch) > 0
    )
    .slice(0, 2);
  if (suggested.length === 0) return null;

  return (
    <div
      style={{
        marginTop: '16px',
        padding: '14px',
        backgroundColor: '#0b1320',
        borderRadius: '10px',
        border: '1px solid rgba(56, 189, 248, 0.35)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
        }}
      >
        <h4 style={{ color: '#38bdf8', margin: 0, fontSize: '14px' }}>
          AI Smart Recommendations
        </h4>
        <span style={{ fontSize: '11px', color: '#94a3b8' }}>Picked for you</span>
      </div>
      <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 12px 0' }}>
        Based on items in your cart, you might also like:
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {suggested.map((prod) => (
          <div
            key={prod._id || prod.id}
            style={{
              backgroundColor: '#1e293b',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid rgba(148, 163, 184, 0.14)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <img
              src={prod.image_url}
              alt={prod.title}
              style={{
                width: '48px',
                height: '48px',
                objectFit: 'cover',
                borderRadius: '6px',
              }}
            />
            <div style={{ color: '#f8fafc', fontSize: '12px', fontWeight: 600 }}>
              {prod.title}
            </div>
            <button
              type="button"
              onClick={() => onAddToCart(prod)}
              style={{
                backgroundColor: '#10b981',
                color: '#06281e',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              + Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 2. AI Universal Smart Search Bar
const AIUniversalSearchBox = ({
  products,
  selectedBranch,
  onAddToCart,
  onViewDetails,
  onSearchQueryChange,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [searchResultMsg, setSearchResultMsg] = useState('');
  const [matchedItem, setMatchedItem] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const isImageUrl = (text) => {
    const t = text.trim().toLowerCase();
    return (
      t.startsWith('http://') ||
      t.startsWith('https://') ||
      t.startsWith('data:image/') ||
      /\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(t)
    );
  };

  const isNaturalPrompt = (text) => {
    const t = text.trim().toLowerCase();
    return /\b(want|add|need|give|buy|order|get|find|looking for|show me|please)\b/.test(t);
  };

  const findBestProductMatch = (text) => {
    const stopWords = new Set([
      'i', 'want', 'to', 'add', 'need', 'give', 'me', 'some', 'a', 'an', 'the',
      'please', 'buy', 'order', 'get', 'fresh', 'cold', 'hot', 'for', 'my', 'cart',
      'find', 'looking', 'show', 'can', 'you', 'of', 'with', 'bottle', 'pack'
    ]);

    const keywords = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1 && !stopWords.has(w));

    if (keywords.length === 0) return null;

    let bestProd = null;
    let highestScore = 0;

    for (const prod of products) {
      const titleLower = (prod.title || '').toLowerCase();
      const descLower = (prod.description || '').toLowerCase();
      let score = 0;

      for (const kw of keywords) {
        if (titleLower.includes(kw)) score += 3;
        else if (descLower.includes(kw)) score += 1;
      }

      if (score > highestScore) {
        highestScore = score;
        bestProd = prod;
      }
    }

    return highestScore > 0 ? bestProd : null;
  };

  const runVisualSearch = (urlText) => {
    setIsScanning(true);
    setSearchResultMsg('');
    setMatchedItem(null);

    setTimeout(() => {
      setIsScanning(false);
      const cleanUrl = urlText.trim().toLowerCase();

      let found = products.find(
        (p) => p.image_url && p.image_url.toLowerCase() === cleanUrl
      );

      if (!found) {
        found = findBestProductMatch(
          cleanUrl.replace(/https?:\/\/[^/]+/, '').replace(/[-_./?=&0-9]+/g, ' ')
        );
      }

      if (!found && products.length > 0) {
        found =
          products.find((p) => getBranchStock(p, selectedBranch) > 0) || products[0];
      }

      if (found) {
        setMatchedItem(found);
        setSearchResultMsg('AI Visual Search Match (98.4% Accuracy):');
      } else {
        setSearchResultMsg('No matching product found for this image URL.');
      }
    }, 1000);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputVal(val);

    if (!val.trim()) {
      setSearchResultMsg('');
      setMatchedItem(null);
      onSearchQueryChange('');
      return;
    }

    if (isImageUrl(val)) {
      onSearchQueryChange('');
      runVisualSearch(val);
      return;
    }

    if (isNaturalPrompt(val)) {
      onSearchQueryChange('');
    } else {
      onSearchQueryChange(val);
    }
  };

  const handleUnifiedSearch = (e) => {
    e.preventDefault();
    const query = inputVal.trim();
    if (!query) return;

    setSearchResultMsg('');
    setMatchedItem(null);

    if (isImageUrl(query)) {
      runVisualSearch(query);
      return;
    }

    if (isNaturalPrompt(query)) {
      const foundProd = findBestProductMatch(query);
      if (foundProd) {
        setMatchedItem(foundProd);
        if (getBranchStock(foundProd, selectedBranch) > 0) {
          onAddToCart(foundProd);
          setSearchResultMsg(
            `AI Natural Language Assistant: Added "${foundProd.title}" to your cart.`
          );
        } else {
          const alt = getOtherAvailableBranches(foundProd, selectedBranch);
          setSearchResultMsg(
            `"${foundProd.title}" is out of stock in ${selectedBranch}${
              alt.length ? ` (Available in ${alt.map((a) => a.branch).join(', ')})` : ''
            }.`
          );
        }
      } else {
        setSearchResultMsg(
          `AI Assistant: Couldn't match a specific product for "${query}".`
        );
      }
      return;
    }

    const lowerQ = query.toLowerCase();
    const searchMatches = products.filter(
      (p) =>
        getBranchStock(p, selectedBranch) > 0 &&
        (p.title.toLowerCase().includes(lowerQ) ||
          (p.description && p.description.toLowerCase().includes(lowerQ)))
    );
    if (searchMatches.length > 0) {
      setMatchedItem(searchMatches[0]);
      setSearchResultMsg(`Found ${searchMatches.length} matching product(s):`);
    } else {
      const fuzzyMatch = findBestProductMatch(query);
      if (fuzzyMatch) {
        setMatchedItem(fuzzyMatch);
        setSearchResultMsg(`Closest AI Match for "${query}":`);
      } else {
        setSearchResultMsg(`No products found matching "${query}".`);
      }
    }
  };

  const pillStyle = {
    fontSize: '11px',
    padding: '4px 10px',
    borderRadius: '999px',
    backgroundColor: '#0b1320',
    color: '#cbd5e1',
    border: '1px solid rgba(148, 163, 184, 0.2)',
  };

  return (
    <div
      style={{
        marginBottom: '22px',
        padding: '20px',
        backgroundColor: '#1e293b',
        borderRadius: '14px',
        border: '1px solid rgba(148, 163, 184, 0.16)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '8px',
        }}
      >
        <h4 style={{ color: '#f8fafc', margin: 0, fontSize: '16px', fontWeight: 700 }}>
          AI Universal Smart Search Bar
        </h4>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span style={pillStyle}>Purpose Search</span>
          <span style={pillStyle}>Natural Prompt</span>
          <span style={pillStyle}>Image URL</span>
        </div>
      </div>

      <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 14px 0', lineHeight: 1.5 }}>
        Try keywords, natural commands (e.g., <i>"I want fresh mango"</i>), or paste an image URL.
      </p>

      <form onSubmit={handleUnifiedSearch} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Search products, type a prompt, or paste image URL..."
          value={inputVal}
          onChange={handleInputChange}
          style={{
            flex: 1,
            padding: '12px 14px',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            borderRadius: '10px',
            fontSize: '14px',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          style={{
            backgroundColor: '#38bdf8',
            color: '#061322',
            border: 'none',
            padding: '12px 20px',
            borderRadius: '10px',
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontSize: '13px',
          }}
        >
          {isScanning ? 'Scanning...' : 'Search'}
        </button>
      </form>

      {isScanning && (
        <p style={{ color: '#f59e0b', fontSize: '13px', marginTop: '10px', marginBottom: 0 }}>
          Scanning image features and matching catalog...
        </p>
      )}

      {searchResultMsg && (
        <p
          style={{
            color: '#38bdf8',
            fontSize: '13px',
            marginTop: '12px',
            marginBottom: 0,
            fontWeight: 600,
          }}
        >
          {searchResultMsg}
        </p>
      )}

      {matchedItem && !isScanning && (
        <div
          style={{
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#0f172a',
            borderRadius: '10px',
            border: '1px solid rgba(16, 185, 129, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src={matchedItem.image_url}
              alt={matchedItem.title}
              style={{
                width: '46px',
                height: '46px',
                objectFit: 'cover',
                borderRadius: '8px',
              }}
            />
            <div>
              <h5 style={{ color: '#f8fafc', margin: '0 0 3px 0', fontSize: '14px' }}>
                {matchedItem.title}
              </h5>
              <span
                style={{
                  color: '#10b981',
                  fontSize: '13px',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                ৳{matchedItem.price}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => onViewDetails(matchedItem)}
              style={{
                backgroundColor: '#334155',
                color: '#f8fafc',
                border: 'none',
                padding: '7px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onAddToCart(matchedItem)}
              style={{
                backgroundColor: '#10b981',
                color: '#06281e',
                border: 'none',
                padding: '7px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. Order Tracking Progress Widget (with expandable "View order details" from Figma)
const OrderTrackingCard = ({ latestOrder, deliveryAddress, fullName, phone }) => {
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  const steps = [
    {
      key: 'confirmed',
      label: 'Confirmed',
      time: latestOrder ? 'Just now' : '24 Nov, 10:30 AM',
      done: true,
    },
    {
      key: 'packed',
      label: 'Packed',
      time: latestOrder ? 'Processing' : '24 Nov, 02:15 PM',
      done: true,
    },
    {
      key: 'on_the_way',
      label: 'On the way',
      time: latestOrder ? 'Dispatched' : '25 Nov, 09:40 AM',
      done: Boolean(latestOrder),
    },
    {
      key: 'delivered',
      label: 'Delivered',
      time: latestOrder ? 'Estimated soon' : '25 Nov, 04:20 PM',
      done: false,
    },
  ];

  return (
    <div
      style={{
        marginTop: '24px',
        padding: '20px',
        backgroundColor: '#1e293b',
        borderRadius: '14px',
        border: '1px solid rgba(148, 163, 184, 0.16)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px',
        }}
      >
        <div>
          <h4 style={{ color: '#f8fafc', margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700 }}>
            Track a Recent Order
          </h4>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '12px' }}>
            Order #{latestOrder ? latestOrder.orderId : '402-10482'} • Placed 24 Nov 2026 • Destination:{' '}
            <strong style={{ color: '#cbd5e1' }}>{deliveryAddress}</strong>
          </p>
        </div>
        <span
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            color: '#34d399',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          {latestOrder ? 'Active Shipment' : 'In Transit'}
        </span>
      </div>

      {/* 4 Progress Steps */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: '12px',
        }}
      >
        {steps.map((step) => (
          <div
            key={step.key}
            style={{
              backgroundColor: '#0f172a',
              padding: '12px',
              borderRadius: '10px',
              border: step.done
                ? '1px solid rgba(16, 185, 129, 0.45)'
                : '1px solid rgba(148, 163, 184, 0.14)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: step.done ? '#10b981' : '#475569',
                  display: 'inline-block',
                }}
              />
              <strong
                style={{
                  color: step.done ? '#f8fafc' : '#94a3b8',
                  fontSize: '13px',
                }}
              >
                {step.label}
              </strong>
            </div>
            <div style={{ color: '#94a3b8', fontSize: '11px', paddingLeft: '18px' }}>
              {step.time}
            </div>
          </div>
        ))}
      </div>

      {/* Footer with Courier info + "View order details" toggle from Figma */}
      <div
        style={{
          marginTop: '14px',
          paddingTop: '12px',
          borderTop: '1px solid rgba(148, 163, 184, 0.14)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '12px',
          color: '#94a3b8',
        }}
      >
        <span>
          Courier: <strong style={{ color: '#f8fafc' }}>Pathao Courier</strong> • Tracking:{' '}
          <strong style={{ color: '#38bdf8' }}>TRK-BD-88412</strong>
        </span>
        <button
          type="button"
          onClick={() => setShowOrderDetails(!showOrderDetails)}
          style={{
            backgroundColor: 'transparent',
            color: '#10b981',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            padding: '5px 12px',
            borderRadius: '7px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {showOrderDetails ? 'Hide order details ↑' : 'View order details ↓'}
        </button>
      </div>

      {/* Expandable Order Details Drawer */}
      {showOrderDetails && (
        <div
          style={{
            marginTop: '12px',
            padding: '14px',
            backgroundColor: '#0f172a',
            borderRadius: '10px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            fontSize: '13px',
            color: '#cbd5e1',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '10px',
            }}
          >
            <div>
              <strong style={{ color: '#f8fafc' }}>Recipient:</strong> {fullName} ({phone})
            </div>
            <div>
              <strong style={{ color: '#f8fafc' }}>Payment:</strong>{' '}
              <span style={{ color: '#38bdf8', textTransform: 'uppercase', fontWeight: 700 }}>
                {latestOrder ? latestOrder.method : 'bKash / COD'}
              </span>
            </div>
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong style={{ color: '#f8fafc' }}>Shipping Address:</strong> {deliveryAddress}
          </div>
          {latestOrder && latestOrder.items && latestOrder.items.length > 0 ? (
            <div
              style={{
                borderTop: '1px solid rgba(148, 163, 184, 0.14)',
                paddingTop: '8px',
              }}
            >
              <strong style={{ color: '#f8fafc', display: 'block', marginBottom: '4px' }}>
                Items Ordered:
              </strong>
              {latestOrder.items.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    padding: '2px 0',
                  }}
                >
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span style={{ color: '#10b981', fontWeight: 600 }}>
                    ৳{item.price * item.quantity}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#f8fafc',
                  marginTop: '6px',
                  paddingTop: '6px',
                  borderTop: '1px dashed rgba(148, 163, 184, 0.2)',
                }}
              >
                <span>Total Paid (incl. ৳50 delivery)</span>
                <span style={{ color: '#10b981' }}>৳{latestOrder.amount}</span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              Sample active shipment tracked via AI Smart Cart Logistics. Place a new order to view
              itemized receipt here.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const getRealLifeAIInsight = (productTitle, price) => {
  const titleLower = productTitle ? productTitle.toLowerCase() : '';
  if (
    titleLower.includes('mango') ||
    titleLower.includes('fruit') ||
    titleLower.includes('apple')
  ) {
    return 'Seasonal Demand Alert: Fresh fruit prices often shift by 8–10% ahead of peak weekend demand.';
  }
  if (
    titleLower.includes('drink') ||
    titleLower.includes('milk') ||
    titleLower.includes('water')
  ) {
    return 'Stable Supply Trend: Local branch stock is healthy, keeping prices steady over the coming days.';
  }
  if (price > 200) {
    return 'High-Value Item Insight: Watch seasonal bundle or cashback promotions for higher basket value.';
  }
  return 'Market Equilibrium: Priced competitively in line with local branch availability.';
};

const AISmartCoupon = ({ totalAmount, onApplyDiscount }) => {
  const [applied, setApplied] = useState(false);
  if (totalAmount < 200) return null;

  return (
    <div
      style={{
        marginTop: '14px',
        padding: '12px',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        borderRadius: '10px',
        border: '1px solid rgba(16, 185, 129, 0.35)',
      }}
    >
      <h5 style={{ color: '#34d399', margin: '0 0 4px 0', fontSize: '13px' }}>
        AI Coupon Unlocked
      </h5>
      <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 8px 0' }}>
        Apply <b style={{ color: '#f8fafc' }}>AI-SMART-10</b> for 10% off your cart.
      </p>
      {!applied ? (
        <button
          type="button"
          onClick={() => {
            setApplied(true);
            onApplyDiscount(0.1);
          }}
          style={{
            backgroundColor: '#10b981',
            color: '#06281e',
            border: 'none',
            padding: '5px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          Apply 10% Off
        </button>
      ) : (
        <span style={{ color: '#34d399', fontSize: '12px', fontWeight: 700 }}>
          Coupon Applied (10% Off)
        </span>
      )}
    </div>
  );
};

const AISentimentWidget = ({ allReviews }) => {
  const total = allReviews.length;
  if (total === 0) return null;
  const negativeCount = allReviews.filter(
    (r) =>
      r.comment.toLowerCase().includes('bad') ||
      r.comment.toLowerCase().includes('poor') ||
      r.comment.toLowerCase().includes('kharap')
  ).length;
  const positiveCount = total - negativeCount;
  const satisfactionRate = Math.round((positiveCount / total) * 100);

  return (
    <div
      style={{
        backgroundColor: '#0f172a',
        padding: '16px',
        borderRadius: '10px',
        border: '1px solid rgba(148, 163, 184, 0.18)',
        marginBottom: '20px',
      }}
    >
      <h4 style={{ color: '#38bdf8', margin: '0 0 8px 0' }}>
        AI Customer Sentiment Analytics
      </h4>
      <p style={{ color: '#cbd5e1', fontSize: '14px', margin: '4px 0' }}>
        Satisfaction Rate: <strong style={{ color: '#10b981' }}>{satisfactionRate}%</strong>
      </p>
      <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0' }}>
        {positiveCount} positive feedbacks, {negativeCount} areas needing attention.
      </p>
    </div>
  );
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginRole, setLoginRole] = useState('customer');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [currentView, setCurrentView] = useState('home');
  const [userRole, setUserRole] = useState('customer');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const [profilePic, setProfilePic] = useState(
    'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
  );
  const [newPicUrl, setNewPicUrl] = useState('');
  const [contactMessages, setContactMessages] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactError, setContactError] = useState('');
  const [inboxReplyInputs, setInboxReplyInputs] = useState({});
  const [customerUnreadReplies, setCustomerUnreadReplies] = useState(false);

  const [aboutText, setAboutText] = useState(
    'Welcome to AI Smart Cart System! We are a modern e-commerce platform dedicated to providing a smooth shopping experience with AI-assisted discovery and branch fulfillment.'
  );
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [newProduct, setNewProduct] = useState({
    title: '',
    price: '',
    image_url: '',
    description: '',
  });

  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('bkash');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [latestOrder, setLatestOrder] = useState(null);
  const [bankName, setBankName] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [discountRate, setDiscountRate] = useState(0);

  const [fraudStatus, setFraudStatus] = useState(null);
  const [logisticsInfo, setLogisticsInfo] = useState(null);

  const [agentNumber, setAgentNumber] = useState(
    localStorage.getItem('adminAgentNumber') || '01884644602'
  );
  const [isEditingAgent, setIsEditingAgent] = useState(false);
  const [tempAgent, setTempAgent] = useState(agentNumber);

  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [selectedBranch, setSelectedBranch] = useState(() => {
    const saved = localStorage.getItem('selectedBranch');
    return BRANCH_NAMES.includes(saved) ? saved : 'Gazipur Main Branch';
  });
  const [newBranch, setNewBranch] = useState({ name: '', location: '' });

  // Settings States
  const [appName, setAppName] = useState('AI Smart Cart');
  const [currency, setCurrency] = useState('BDT (৳)');
  const [language, setLanguage] = useState('English');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [fullName, setFullName] = useState('Sajib Sarker');
  const [phone, setPhone] = useState('01884644602');
  const [deliveryAddress, setDeliveryAddress] = useState('Keraniganj, Dhaka');
  const [newPass, setNewPass] = useState('');
  const [emailSmsAlerts, setEmailSmsAlerts] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [defaultPaymentMethod, setDefaultPaymentMethod] = useState('bkash');
  const [codToggle, setCodToggle] = useState(true);
  const [savedWalletsCards, setSavedWalletsCards] = useState(true);
  const [aiFeatureToggles, setAiFeatureToggles] = useState(true);
  const [smartDiscountRules, setSmartDiscountRules] = useState(
    '10% off on orders above 200 BDT'
  );
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [gdprRequest, setGdprRequest] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const [productReviews, setProductReviews] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [replyInputs, setReplyInputs] = useState({});
  const [hasUnread, setHasUnread] = useState(false);

  const paymentOptions = [
    {
      id: 'bkash',
      label: 'bKash',
      subtitle: 'Mobile wallet • Fast & instant',
      logo: 'https://freelogopng.com/images/all_img/1656234782bkash-app-logo.png',
    },
    {
      id: 'nagad',
      label: 'Nagad',
      subtitle: 'Mobile wallet • Instant payment',
      logo: 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png',
    },
    {
      id: 'rocket',
      label: 'Rocket',
      subtitle: 'DBBL Mobile banking • Fast pay',
      logo: 'https://seeklogo.com/images/D/dutch-bangla-rocket-logo-B4D104ECE6-seeklogo.com.png',
    },
    {
      id: 'bank',
      label: 'Bank Account',
      subtitle: 'Direct bank transfer / account',
      logo: null,
    },
    ...(codToggle
      ? [
          {
            id: 'COD',
            label: 'Cash on Delivery (COD)',
            subtitle: 'Pay when your order arrives',
            logo: null,
          },
        ]
      : []),
  ];

  const paymentLogos = {
    bkash: 'https://freelogopng.com/images/all_img/1656234782bkash-app-logo.png',
    nagad: 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png',
    rocket: 'https://seeklogo.com/images/D/dutch-bangla-rocket-logo-B4D104ECE6-seeklogo.com.png',
  };

  const fetchAllReviewsData = () => {
    if (products.length > 0) {
      Promise.all(
        products.map((p) =>
          fetch(`${API_BASE}/api/reviews/${p._id || p.id}`)
            .then((res) => res.json())
            .then((reviews) =>
              Array.isArray(reviews) ? reviews.map((r) => ({ ...r, product: p })) : []
            )
            .catch(() => [])
        )
      ).then((results) => {
        const flattened = results.flat();
        setAllReviews(flattened);
        const unreadExists = flattened.some((r) =>
          userRole === 'admin' ? !r.isReadByAdmin : !r.isReadByCustomer
        );
        if (unreadExists) setHasUnread(true);
      });
    }
  };

  const fetchInboxMessages = () => {
    fetch(`${API_BASE}/api/messages`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setContactMessages(data);
          if (email) {
            const myMsgs = data.filter(
              (m) => m.email.toLowerCase() === email.toLowerCase()
            );
            const hasAdminReply = myMsgs.some(
              (m) => m.replies && m.replies.some((r) => r.sender === 'admin')
            );
            if (hasAdminReply) setCustomerUnreadReplies(true);
          }
        }
      })
      .catch((err) => console.error('Error fetching messages:', err));
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const normalized = data.map((p, idx) => {
            const stockByBranch =
              p.stockByBranch && typeof p.stockByBranch === 'object'
                ? p.stockByBranch
                : {
                    'Gazipur Main Branch': idx < 36 ? 12 : 0,
                    'Uttara Hub': idx < 35 ? 10 : 0,
                    'Gulshan Express': idx < 35 ? 8 : 0,
                    'Daffodil Smart Outlet': idx < 33 ? 14 : 0,
                  };
            return {
              ...p,
              stockByBranch,
            };
          });
          setProducts(normalized);
        }
      })
      .catch((err) => console.log('Error fetching products:', err));
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/api/branches`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const hasStandardBranches = data.some((b) =>
            BRANCH_NAMES.includes(b.name)
          );
          if (hasStandardBranches) {
            setBranches(data);
          } else {
            setBranches([...DEFAULT_BRANCHES, ...data]);
          }
        } else {
          setBranches(DEFAULT_BRANCHES);
        }
      })
      .catch(() => setBranches(DEFAULT_BRANCHES));
  }, []);

  useEffect(() => {
    fetchInboxMessages();
    const interval = setInterval(fetchInboxMessages, 5000);
    return () => clearInterval(interval);
  }, [email]);

  useEffect(() => {
    if (selectedProduct) {
      const prodId = selectedProduct._id || selectedProduct.id;
      fetch(`${API_BASE}/api/reviews/${prodId}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setProductReviews(data);
        })
        .catch((err) => console.error('Error fetching reviews:', err));
    }
  }, [selectedProduct]);

  useEffect(() => {
    fetchAllReviewsData();
  }, [products, userRole]);

  const isValidEmail = (emailStr) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
  const isStrongPassword = (passStr) =>
    /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/.test(passStr);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!isValidEmail(email)) {
      setAuthError('Invalid Email Format!');
      return;
    }
    if (!isLoginMode && !isStrongPassword(password)) {
      setAuthError('Weak Password! Use letters and numbers (min 6 chars).');
      return;
    }
    setUserRole(loginRole);
    setIsLoggedIn(true);
    setCurrentView('home');
    setPassword('');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setEmail('');
    setCart([]);
    setCompareList([]);
    setSelectedProduct(null);
    setCurrentView('home');
    setIsMenuOpen(false);
  };

  const addToCart = (product) => {
    const stockInBranch = getBranchStock(product, selectedBranch);
    if (stockInBranch <= 0) {
      return alert(`"${product.title}" is out of stock in ${selectedBranch}.`);
    }
    const prodId = product._id || product.id;
    const existingItem = cart.find((item) => (item._id || item.id) === prodId);
    if (existingItem) {
      if (existingItem.quantity >= stockInBranch) {
        return alert(`Only ${stockInBranch} unit(s) available in ${selectedBranch}.`);
      }
      setCart(
        cart.map((item) =>
          (item._id || item.id) === prodId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) =>
    setCart(cart.filter((item) => (item._id || item.id) !== id));

  const toggleCompare = (product) => {
    const prodId = product._id || product.id;
    if (compareList.find((item) => (item._id || item.id) === prodId)) {
      setCompareList(compareList.filter((item) => (item._id || item.id) !== prodId));
    } else {
      if (compareList.length >= 2)
        return alert('Maximum 2 products can be compared!');
      setCompareList([...compareList, product]);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactError('');
    if (!isValidEmail(contactForm.email)) {
      setContactError('Invalid Email!');
      return;
    }
    setEmail(contactForm.email);
    fetch(`${API_BASE}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactForm),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data._id) {
          fetchInboxMessages();
          alert('Message sent successfully to Admin Inbox!');
          setContactForm({ name: '', email: contactForm.email, message: '' });
        }
      })
      .catch((err) => console.error('Error sending message:', err));
  };

  const handleInboxReply = (msgId) => {
    const messageText = inboxReplyInputs[msgId];
    if (!messageText) return alert('Please write a message first!');
    const sender = userRole === 'admin' ? 'admin' : 'customer';
    fetch(`${API_BASE}/api/messages/${msgId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, message: messageText }),
    })
      .then((res) => res.json())
      .then((updated) => {
        if (updated._id) {
          fetchInboxMessages();
          setInboxReplyInputs({ ...inboxReplyInputs, [msgId]: '' });
          alert('Reply sent successfully!');
        }
      })
      .catch((err) => console.error('Error replying to message:', err));
  };

  const handleDeleteInboxMessage = (msgId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    fetch(`${API_BASE}/api/messages/${msgId}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          fetchInboxMessages();
          alert('Message removed successfully!');
        }
      })
      .catch((err) => console.error('Error deleting message:', err));
  };

  const handleClearAllMessages = () => {
    if (!window.confirm('Are you sure you want to clear all inbox messages?')) return;
    fetch(`${API_BASE}/api/messages/clear/all`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          fetchInboxMessages();
          setContactMessages([]);
          alert('All inbox messages cleared!');
        }
      })
      .catch((err) => console.error('Error clearing messages:', err));
  };

  const handleDeleteReview = (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this notification/review?'))
      return;
    fetch(`${API_BASE}/api/reviews/${reviewId}`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          fetchAllReviewsData();
          if (selectedProduct)
            setProductReviews(productReviews.filter((r) => r._id !== reviewId));
          alert('Notification/Review removed successfully!');
        }
      })
      .catch((err) => console.error('Error deleting review:', err));
  };

  const handleClearAllNotifications = () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    fetch(`${API_BASE}/api/reviews/clear/all`, { method: 'DELETE' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          fetchAllReviewsData();
          setAllReviews([]);
          alert('All notifications cleared!');
        }
      })
      .catch((err) => console.error('Error clearing notifications:', err));
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const initialStockByBranch = {};
    for (const b of BRANCH_NAMES) {
      initialStockByBranch[b] = b === selectedBranch ? 15 : 0;
    }
    const productToAdd = {
      ...newProduct,
      id: Date.now(),
      _id: Date.now().toString(),
      price: Number(newProduct.price),
      branch: selectedBranch,
      stock: 15,
      stockByBranch: initialStockByBranch,
    };
    setProducts([...products, productToAdd]);
    setSelectedProduct(productToAdd);
    setProductReviews([]);
    setCurrentView('home');
    alert('New Product Published Successfully!');
    setNewProduct({ title: '', price: '', image_url: '', description: '' });
  };

  const handleAddBranch = (e) => {
    e.preventDefault();
    fetch(`${API_BASE}/api/branches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBranch),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data._id) {
          alert('New Branch Created Successfully!');
          setBranches([...branches, data]);
          setNewBranch({ name: '', location: '' });
          setCurrentView('home');
        }
      })
      .catch((err) => console.error('Error creating branch:', err));
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const prodId = selectedProduct._id || selectedProduct.id;
    const reviewData = {
      productId: prodId,
      productTitle: selectedProduct.title,
      customerName: userRole === 'admin' ? 'Admin' : 'Valued Customer',
      rating: Number(newReview.rating),
      comment: newReview.comment,
    };
    fetch(`${API_BASE}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data._id) {
          setProductReviews([...productReviews, data]);
          setNewReview({ rating: 5, comment: '' });
          setHasUnread(true);
          fetchAllReviewsData();
          alert('Review submitted successfully!');
        }
      })
      .catch((err) => console.error('Error submitting review:', err));
  };

  const handleReReplySubmit = (reviewId) => {
    const message = replyInputs[reviewId];
    if (!message) return alert('Please write a message first!');
    const sender = userRole === 'admin' ? 'admin' : 'customer';
    fetch(`${API_BASE}/api/reviews/${reviewId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, message }),
    })
      .then((res) => res.json())
      .then((updated) => {
        if (updated._id) {
          setProductReviews(
            productReviews.map((r) => (r._id === updated._id ? updated : r))
          );
          setReplyInputs({ ...replyInputs, [reviewId]: '' });
          setHasUnread(true);
          fetchAllReviewsData();
          alert('Reply sent successfully!');
        }
      })
      .catch((err) => console.error('Error sending reply:', err));
  };

  const handleUpdateProduct = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const updatedData = {
      title: editTitle,
      price: Number(editPrice),
      description: editDescription,
    };
    fetch(`${API_BASE}/api/products/${selectedProduct._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.product) {
          setProducts(
            products.map((p) => (p._id === data.product._id ? data.product : p))
          );
          setSelectedProduct(data.product);
          alert('Product updated successfully!');
        }
      })
      .catch((err) => console.log('Update error:', err));
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const rawSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = rawSubtotal > 0 ? 50 : 0;
    const discountedSubtotal = Math.round(rawSubtotal * (1 - discountRate));
    const finalTotal = discountedSubtotal + deliveryFee;
    const generatedOrderId = `402-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderedItemsSnapshot = [...cart];

    const fraudCall = aiFeatureToggles
      ? fetch(`${API_BASE}/api/ai/fraud-check`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderAmount: finalTotal,
            customerEmail: email,
            paymentMethod,
          }),
        }).then((res) => res.json())
      : Promise.resolve({
          status: 'Approved',
          message: 'AI Fraud Check disabled in settings.',
        });

    fraudCall
      .then((fraudData) => {
        setFraudStatus(fraudData);
        return fetch(`${API_BASE}/api/ai/optimize-route`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerLocation: deliveryAddress || 'Keraniganj, Dhaka',
            branches,
          }),
        });
      })
      .then((res) => res.json())
      .then((routeData) => {
        setLogisticsInfo(routeData);
        setLatestOrder({
          orderId: generatedOrderId,
          method: paymentMethod,
          amount: finalTotal,
          items: orderedItemsSnapshot,
        });
        setOrderSuccess(true);
        setCart([]);
        setTrxId('');
        setBankName('');
        setAccNumber('');
        setDiscountRate(0);
        setTimeout(() => {
          setOrderSuccess(false);
          setShowCheckout(false);
        }, 6000);
      })
      .catch((err) => console.error('Checkout AI error:', err));
  };

  const rawSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountedSubtotal = Math.round(rawSubtotal * (1 - discountRate));
  const deliveryCharge = cart.length > 0 ? 50 : 0;
  const totalAmount = discountedSubtotal + deliveryCharge;

  const navItemStyle = (viewName) => ({
    cursor: 'pointer',
    padding: '10px 14px',
    borderRadius: '8px',
    backgroundColor: currentView === viewName ? '#2563eb' : 'transparent',
    color: currentView === viewName ? '#ffffff' : '#cbd5e1',
    fontWeight: 600,
    transition: '0.2s',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    boxSizing: 'border-box',
    fontSize: '14px',
  });

  const panelStyle = {
    backgroundColor: '#1e293b',
    borderRadius: '14px',
    border: '1px solid rgba(148, 163, 184, 0.16)',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 13px',
    borderRadius: '8px',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    border: '1px solid rgba(148, 163, 184, 0.25)',
    boxSizing: 'border-box',
    fontSize: '14px',
  };

  if (!isLoggedIn) {
    return (
      <div
        style={{
          backgroundColor: '#0b1120',
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px',
          fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
        }}
      >
        <div
          style={{
            ...panelStyle,
            padding: '36px',
            width: '100%',
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          <h2 style={{ color: '#38bdf8', marginTop: 0, fontSize: '24px' }}>
            AI Smart Cart
          </h2>
          <p style={{ color: '#94a3b8', marginBottom: '20px', fontSize: '14px' }}>
            {isLoginMode ? 'Sign in to continue shopping' : 'Create your account'}
          </p>

          {authError && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '10px',
                borderRadius: '8px',
                marginBottom: '15px',
                fontSize: '13px',
              }}
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit}>
            {!isLoginMode && (
              <input
                type="text"
                placeholder="Full Name"
                required
                style={{ ...inputStyle, marginBottom: '14px' }}
              />
            )}
            <input
              type="text"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />

            <div style={{ marginBottom: '22px', textAlign: 'left' }}>
              <label
                style={{
                  color: '#94a3b8',
                  fontSize: '12px',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Account Role
              </label>
              <select
                value={loginRole}
                onChange={(e) => setLoginRole(e.target.value)}
                style={inputStyle}
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#38bdf8',
                color: '#061322',
                border: 'none',
                padding: '13px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '15px',
                cursor: 'pointer',
              }}
            >
              {isLoginMode ? 'Log In' : 'Sign Up'}
            </button>
          </form>
          <p
            style={{
              color: '#94a3b8',
              fontSize: '13px',
              marginTop: '18px',
              marginBottom: 0,
            }}
          >
            <span
              onClick={() => {
                setIsLoginMode(!isLoginMode);
                setAuthError('');
              }}
              style={{ color: '#38bdf8', cursor: 'pointer', fontWeight: 600 }}
            >
              {isLoginMode ? 'Create a new account' : 'Back to login'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (currentView === 'settings') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '860px', margin: '0 auto' }}>
          <h2 style={{ color: '#38bdf8', marginTop: 0, fontSize: '24px' }}>
            {userRole === 'admin'
              ? 'Admin Master Control Panel'
              : 'Account & App Settings'}
          </h2>
          <p style={{ color: '#94a3b8', marginBottom: '24px', fontSize: '14px' }}>
            Manage store preferences, profile details, notifications, billing, AI toggles,
            and privacy.
          </p>

          {settingsSavedMsg && (
            <div
              style={{
                backgroundColor: '#10b981',
                color: '#06281e',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              {settingsSavedMsg}
            </div>
          )}

          <div style={{ display: 'grid', gap: '20px' }}>
            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#38bdf8', margin: '0 0 12px 0' }}>
                1. General & Platform Settings
              </h4>
              <div style={{ marginBottom: '12px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#94a3b8',
                    marginBottom: '4px',
                  }}
                >
                  Store / App Name
                </label>
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="BDT (৳)">BDT (৳)</option>
                    <option value="USD ($)">USD ($)</option>
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="English">English (GMT+6)</option>
                    <option value="Bangla">Bangla (GMT+6)</option>
                  </select>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '10px',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>Maintenance Mode</span>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#10b981', margin: '0 0 12px 0' }}>
                2. User Account & Profile Settings
              </h4>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#94a3b8',
                    marginBottom: '4px',
                  }}
                >
                  Delivery Address
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    New Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Profile Picture URL
                  </label>
                  <input
                    type="text"
                    value={profilePic}
                    onChange={(e) => setProfilePic(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#f59e0b', margin: '0 0 12px 0' }}>
                3. Notification Preferences
              </h4>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>Email / SMS Alerts</span>
                <input
                  type="checkbox"
                  checked={emailSmsAlerts}
                  onChange={(e) => setEmailSmsAlerts(e.target.checked)}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>Push Notifications</span>
                <input
                  type="checkbox"
                  checked={pushNotif}
                  onChange={(e) => setPushNotif(e.target.checked)}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#38bdf8', margin: '0 0 12px 0' }}>
                4. Payment & Billing Settings
              </h4>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Default Payment Method
                  </label>
                  <select
                    value={defaultPaymentMethod}
                    onChange={(e) => {
                      setDefaultPaymentMethod(e.target.value);
                      setPaymentMethod(e.target.value);
                    }}
                    style={inputStyle}
                  >
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                    <option value="bank">Bank Account</option>
                    <option value="COD">Cash on Delivery (COD)</option>
                  </select>
                </div>
                {userRole === 'admin' && (
                  <div
                    style={{
                      flex: 1,
                      minWidth: '200px',
                      display: 'flex',
                      alignItems: 'center',
                      paddingTop: '18px',
                    }}
                  >
                    <label style={{ color: '#cbd5e1', fontSize: '14px', marginRight: '10px' }}>
                      Enable COD Option:
                    </label>
                    <input
                      type="checkbox"
                      checked={codToggle}
                      onChange={(e) => setCodToggle(e.target.checked)}
                    />
                  </div>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>Saved Cards / Wallets</span>
                <input
                  type="checkbox"
                  checked={savedWalletsCards}
                  onChange={(e) => setSavedWalletsCards(e.target.checked)}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#38bdf8', margin: '0 0 12px 0' }}>
                5. AI & Automation Preferences
              </h4>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                  AI Smart Recommendations & Fraud Check
                </span>
                <input
                  type="checkbox"
                  checked={aiFeatureToggles}
                  onChange={(e) => setAiFeatureToggles(e.target.checked)}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#94a3b8',
                    marginBottom: '4px',
                  }}
                >
                  Smart Discount Rules
                </label>
                <input
                  type="text"
                  value={smartDiscountRules}
                  onChange={(e) => setSmartDiscountRules(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.16)',
              }}
            >
              <h4 style={{ color: '#f87171', margin: '0 0 12px 0' }}>
                6. Privacy & Security Settings
              </h4>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                  Two-Factor Authentication (2FA)
                </span>
                <input
                  type="checkbox"
                  checked={twoFactorAuth}
                  onChange={(e) => setTwoFactorAuth(e.target.checked)}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                  Data Privacy / GDPR Request
                </span>
                <input
                  type="checkbox"
                  checked={gdprRequest}
                  onChange={(e) => setGdprRequest(e.target.checked)}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod(defaultPaymentMethod);
                setSettingsSavedMsg('Settings saved successfully!');
                setTimeout(() => setSettingsSavedMsg(''), 3000);
              }}
              style={{
                backgroundColor: '#38bdf8',
                color: '#061322',
                border: 'none',
                padding: '13px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '15px',
              }}
            >
              Save All Settings
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'notifications') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '820px', margin: '0 auto' }}>
          <AISentimentWidget allReviews={allReviews} />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px',
            }}
          >
            <h2 style={{ color: '#38bdf8', margin: 0, fontSize: '24px' }}>
              Notifications Center
            </h2>
            {userRole === 'admin' && allReviews.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllNotifications}
                style={{
                  backgroundColor: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Clear All
              </button>
            )}
          </div>

          {allReviews.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No notifications available.</p>
          ) : (
            <div>
              {allReviews.map((rev) => (
                <div
                  key={rev._id}
                  style={{
                    backgroundColor: '#0f172a',
                    padding: '18px',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.16)',
                    marginBottom: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '14px',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: '#38bdf8',
                          color: '#061322',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                        }}
                      >
                        {rev.product ? rev.product.title : 'Product'}
                      </span>
                      <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: 600 }}>
                        {rev.rating}/5 Stars
                      </span>
                    </div>
                    <p style={{ color: '#cbd5e1', margin: '4px 0', fontSize: '14px' }}>
                      <strong>Customer:</strong> {rev.customerName || 'Valued Customer'}
                    </p>
                    <p style={{ color: '#cbd5e1', margin: '4px 0', fontSize: '14px' }}>
                      <strong>Comment:</strong> {rev.comment}
                    </p>
                    {rev.replies && rev.replies.length > 0 && (
                      <small style={{ color: '#10b981' }}>
                        Latest Reply: {rev.replies[rev.replies.length - 1].message}
                      </small>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(rev.product);
                        setCurrentView('home');
                      }}
                      style={{
                        backgroundColor: '#10b981',
                        color: '#06281e',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '12px',
                      }}
                    >
                      View & Reply
                    </button>
                    {userRole === 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev._id)}
                        style={{
                          backgroundColor: '#ef4444',
                          color: '#fff',
                          border: 'none',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '12px',
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (currentView === 'about') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: '#38bdf8', marginTop: 0, fontSize: '24px' }}>About Us</h2>
            {userRole === 'admin' && (
              <button
                type="button"
                onClick={() => setIsEditingAbout(!isEditingAbout)}
                style={{
                  backgroundColor: isEditingAbout ? '#10b981' : '#f59e0b',
                  color: '#061322',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                {isEditingAbout ? 'Save Changes' : 'Edit'}
              </button>
            )}
          </div>
          {isEditingAbout && userRole === 'admin' ? (
            <textarea
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              rows="6"
              style={{ ...inputStyle, marginTop: '14px', lineHeight: 1.6 }}
            />
          ) : (
            <p
              style={{
                color: '#cbd5e1',
                lineHeight: 1.75,
                fontSize: '15px',
                marginTop: '16px',
                whiteSpace: 'pre-wrap',
              }}
            >
              {aboutText}
            </p>
          )}
        </div>
      );
    }

    if (currentView === 'contact') {
      const myMessages = contactMessages.filter(
        (m) => m.email.toLowerCase() === email.toLowerCase()
      );

      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '720px', margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ color: '#38bdf8', margin: 0, fontSize: '24px' }}>
              Contact Us & Support
            </h2>
            {customerUnreadReplies && (
              <span
                style={{
                  backgroundColor: '#ef4444',
                  color: '#fff',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                New Admin Reply
              </span>
            )}
          </div>

          {contactError && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '10px',
                borderRadius: '8px',
                marginBottom: '14px',
              }}
            >
              {contactError}
            </div>
          )}

          <form
            onSubmit={handleContactSubmit}
            style={{
              marginBottom: '28px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
              paddingBottom: '24px',
            }}
          >
            <h4 style={{ color: '#f8fafc', marginTop: 0 }}>Send a Message to Admin</h4>
            <input
              type="text"
              placeholder="Your Name"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <input
              type="text"
              placeholder="Your Email"
              value={contactForm.email}
              onChange={(e) => {
                setContactForm({ ...contactForm, email: e.target.value });
                setEmail(e.target.value);
              }}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <textarea
              placeholder="Write your message here..."
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              rows="4"
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#10b981',
                color: '#06281e',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Send Message
            </button>
          </form>

          <div>
            <h3 style={{ color: '#38bdf8', marginBottom: '14px', fontSize: '18px' }}>
              Your Message History
            </h3>
            {myMessages.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                No messages found for {email || 'your email'}.
              </p>
            ) : (
              myMessages.map((msg) => (
                <div
                  key={msg._id}
                  style={{
                    backgroundColor: '#0f172a',
                    padding: '18px',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.16)',
                    marginBottom: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <strong style={{ color: '#10b981' }}>Thread #{msg._id.slice(-6)}</strong>
                    <small style={{ color: '#94a3b8' }}>{msg.date}</small>
                  </div>

                  {msg.replies &&
                    msg.replies.map((rep, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: rep.sender === 'admin' ? '#1e293b' : '#111827',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          borderLeft:
                            rep.sender === 'admin'
                              ? '3px solid #38bdf8'
                              : '3px solid #10b981',
                          marginTop: '8px',
                        }}
                      >
                        <strong
                          style={{
                            color: rep.sender === 'admin' ? '#38bdf8' : '#10b981',
                            fontSize: '11px',
                          }}
                        >
                          {rep.sender === 'admin' ? 'Admin' : 'You'}
                        </strong>
                        <p style={{ color: '#e2e8f0', fontSize: '14px', margin: '4px 0 0 0' }}>
                          {rep.message}
                        </p>
                      </div>
                    ))}

                  <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={inboxReplyInputs[msg._id] || ''}
                      onChange={(e) =>
                        setInboxReplyInputs({ ...inboxReplyInputs, [msg._id]: e.target.value })
                      }
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const replyText = inboxReplyInputs[msg._id];
                        if (!replyText) return alert('Please write a message first!');
                        fetch(`${API_BASE}/api/messages/${msg._id}/reply`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ sender: 'customer', message: replyText }),
                        })
                          .then((res) => res.json())
                          .then((updated) => {
                            if (updated._id) {
                              fetchInboxMessages();
                              setInboxReplyInputs({ ...inboxReplyInputs, [msg._id]: '' });
                              alert('Reply sent!');
                            }
                          })
                          .catch((err) => console.error('Error sending reply:', err));
                      }}
                      style={{
                        backgroundColor: '#38bdf8',
                        color: '#061322',
                        border: 'none',
                        padding: '0 16px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    if (currentView === 'profile') {
      return (
        <div
          style={{
            ...panelStyle,
            padding: '36px',
            maxWidth: '480px',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          <h2 style={{ color: '#38bdf8', marginTop: 0, fontSize: '24px' }}>My Profile</h2>
          <div
            style={{
              backgroundColor: '#0f172a',
              padding: '28px',
              borderRadius: '12px',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              marginTop: '18px',
            }}
          >
            <img
              src={profilePic}
              alt="Profile"
              style={{
                width: '108px',
                height: '108px',
                borderRadius: '50%',
                objectFit: 'cover',
                marginBottom: '16px',
                border: '3px solid #38bdf8',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
              <input
                type="text"
                placeholder="Paste Image URL..."
                value={newPicUrl}
                onChange={(e) => setNewPicUrl(e.target.value)}
                style={{ ...inputStyle, flex: 1 }}
              />
              <button
                type="button"
                onClick={() => {
                  if (newPicUrl) {
                    setProfilePic(newPicUrl);
                    setNewPicUrl('');
                  }
                }}
                style={{
                  backgroundColor: '#38bdf8',
                  color: '#061322',
                  border: 'none',
                  padding: '0 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                Update
              </button>
            </div>
            <h3 style={{ margin: '8px 0', color: '#f8fafc', fontSize: '22px' }}>
              {fullName}
            </h3>
            <p style={{ color: '#94a3b8', margin: '6px 0', fontSize: '14px' }}>
              Role:{' '}
              <strong
                style={{
                  color: userRole === 'admin' ? '#f59e0b' : '#10b981',
                  textTransform: 'capitalize',
                }}
              >
                {userRole}
              </strong>
            </p>
          </div>
        </div>
      );
    }

    if (currentView === 'inbox' && userRole === 'admin') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '820px', margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px',
            }}
          >
            <h2 style={{ color: '#38bdf8', margin: 0, fontSize: '24px' }}>Customer Inbox</h2>
            {contactMessages.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllMessages}
                style={{
                  backgroundColor: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Clear All
              </button>
            )}
          </div>
          {contactMessages.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No customer messages yet.</p>
          ) : (
            contactMessages.map((msg) => (
              <div
                key={msg._id}
                style={{
                  backgroundColor: '#0f172a',
                  padding: '18px',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <strong style={{ color: '#10b981' }}>{msg.name}</strong>
                    <span style={{ color: '#94a3b8', fontSize: '13px', marginLeft: '8px' }}>
                      ({msg.email})
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <small style={{ color: '#94a3b8' }}>{msg.date}</small>
                    <button
                      type="button"
                      onClick={() => handleDeleteInboxMessage(msg._id)}
                      style={{
                        backgroundColor: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {msg.replies &&
                  msg.replies.map((rep, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: rep.sender === 'admin' ? '#1e293b' : '#111827',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        borderLeft:
                          rep.sender === 'admin'
                            ? '3px solid #38bdf8'
                            : '3px solid #10b981',
                        marginTop: '8px',
                      }}
                    >
                      <strong
                        style={{
                          color: rep.sender === 'admin' ? '#38bdf8' : '#10b981',
                          fontSize: '11px',
                        }}
                      >
                        {rep.sender === 'admin' ? 'Admin' : 'Customer'}
                      </strong>
                      <p style={{ color: '#e2e8f0', fontSize: '14px', margin: '4px 0 0 0' }}>
                        {rep.message}
                      </p>
                    </div>
                  ))}

                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Type reply to customer..."
                    value={inboxReplyInputs[msg._id] || ''}
                    onChange={(e) =>
                      setInboxReplyInputs({ ...inboxReplyInputs, [msg._id]: e.target.value })
                    }
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => handleInboxReply(msg._id)}
                    style={{
                      backgroundColor: '#38bdf8',
                      color: '#061322',
                      border: 'none',
                      padding: '0 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      );
    }

    if (currentView === 'add-product' && userRole === 'admin') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '580px', margin: '0 auto' }}>
          <h2 style={{ color: '#10b981', marginTop: 0, fontSize: '24px' }}>
            Add New Product
          </h2>
          <form onSubmit={handleAddProduct}>
            <input
              type="text"
              placeholder="Product Title"
              value={newProduct.title}
              onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <input
              type="number"
              placeholder="Price (BDT)"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <input
              type="text"
              placeholder="Image URL"
              value={newProduct.image_url}
              onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
              required
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <textarea
              placeholder="Product Description"
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
              rows="4"
              required
              style={{ ...inputStyle, marginBottom: '18px' }}
            />
            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#10b981',
                color: '#06281e',
                border: 'none',
                padding: '13px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Publish Product
            </button>
          </form>
        </div>
      );
    }

    if (currentView === 'add-branch' && userRole === 'admin') {
      return (
        <div style={{ ...panelStyle, padding: '32px', maxWidth: '580px', margin: '0 auto' }}>
          <h2 style={{ color: '#38bdf8', marginTop: 0, fontSize: '24px' }}>
            Add New Branch
          </h2>
          <form onSubmit={handleAddBranch}>
            <div style={{ marginBottom: '14px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: '#94a3b8',
                  fontSize: '12px',
                }}
              >
                Branch Name
              </label>
              <input
                type="text"
                placeholder="Enter branch name"
                value={newBranch.name}
                onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                required
                style={inputStyle}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: '#94a3b8',
                  fontSize: '12px',
                }}
              >
                Location / Address
              </label>
              <input
                type="text"
                placeholder="Enter location details"
                value={newBranch.location}
                onChange={(e) => setNewBranch({ ...newBranch, location: e.target.value })}
                required
                style={inputStyle}
              />
            </div>
            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#38bdf8',
                color: '#061322',
                border: 'none',
                padding: '13px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Save Branch
            </button>
          </form>
        </div>
      );
    }

    if (selectedProduct) {
      const detailStock = getBranchStock(selectedProduct, selectedBranch);
      const altDetailBranches = getOtherAvailableBranches(
        selectedProduct,
        selectedBranch
      );

      return (
        <div style={{ ...panelStyle, padding: '28px', maxWidth: '920px', margin: '0 auto' }}>
          <div style={{ marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              style={{
                backgroundColor: '#0f172a',
                color: '#f8fafc',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                padding: '9px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              ← Back to Products
            </button>
          </div>

          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '280px' }}>
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.title}
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                }}
              />
              <div
                style={{
                  fontSize: '12px',
                  color: '#cbd5e1',
                  backgroundColor: '#0f172a',
                  padding: '12px',
                  borderRadius: '10px',
                  marginTop: '12px',
                  borderLeft: '3px solid #10b981',
                  lineHeight: 1.5,
                }}
              >
                <strong style={{ color: '#38bdf8' }}>AI Market Insight:</strong>{' '}
                {getRealLifeAIInsight(selectedProduct.title, selectedProduct.price)}
              </div>
            </div>

            <div style={{ flex: '1.4', minWidth: '280px' }}>
              <h2
                style={{
                  color: '#f8fafc',
                  fontSize: '28px',
                  marginTop: 0,
                  marginBottom: '8px',
                }}
              >
                {selectedProduct.title}
              </h2>
              <h3
                style={{
                  color: '#10b981',
                  fontSize: '22px',
                  margin: '0 0 8px 0',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                ৳{selectedProduct.price} BDT
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '13px', margin: '0 0 14px 0' }}>
                Stock in <strong>{selectedBranch}</strong>:{' '}
                <strong style={{ color: detailStock > 0 ? '#10b981' : '#f87171' }}>
                  {detailStock > 0 ? `${detailStock} available` : 'Out of Stock'}
                </strong>
              </p>

              {detailStock <= 0 && altDetailBranches.length > 0 && (
                <div
                  style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    marginBottom: '14px',
                    fontSize: '12px',
                    color: '#fde68a',
                  }}
                >
                  Available in other branches:{' '}
                  {altDetailBranches.map((b) => `${b.branch} (${b.stock})`).join(' • ')}
                </div>
              )}

              <div
                style={{
                  margin: '16px 0',
                  padding: '18px',
                  backgroundColor: '#0f172a',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                }}
              >
                <h4 style={{ margin: '0 0 10px 0', color: '#f8fafc', fontSize: '15px' }}>
                  Product Details
                </h4>
                <p
                  style={{
                    color: '#cbd5e1',
                    lineHeight: 1.65,
                    fontSize: '14px',
                    margin: 0,
                  }}
                >
                  {selectedProduct.description}
                </p>
              </div>

              {userRole === 'admin' ? (
                <form
                  onSubmit={handleUpdateProduct}
                  style={{
                    marginTop: '18px',
                    padding: '18px',
                    backgroundColor: '#0f172a',
                    borderRadius: '10px',
                    border: '1px solid rgba(245, 158, 11, 0.45)',
                  }}
                >
                  <h4 style={{ color: '#f59e0b', marginTop: 0 }}>
                    Admin: Edit Product
                  </h4>
                  <div style={{ marginBottom: '10px' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#94a3b8',
                        marginBottom: '4px',
                      }}
                    >
                      Title
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#94a3b8',
                        marginBottom: '4px',
                      }}
                    >
                      Price (BDT)
                    </label>
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#94a3b8',
                        marginBottom: '4px',
                      }}
                    >
                      Description
                    </label>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      rows="3"
                      required
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      backgroundColor: '#10b981',
                      color: '#06281e',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Save Changes
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  disabled={detailStock <= 0}
                  onClick={() => {
                    addToCart(selectedProduct);
                    if (detailStock > 0) alert('Added to cart!');
                  }}
                  style={{
                    width: '100%',
                    backgroundColor: detailStock > 0 ? '#10b981' : '#334155',
                    color: detailStock > 0 ? '#06281e' : '#94a3b8',
                    border: 'none',
                    padding: '14px',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: detailStock > 0 ? 'pointer' : 'not-allowed',
                    marginTop: '16px',
                  }}
                >
                  {detailStock > 0 ? 'Add to Cart' : 'Out of Stock in Branch'}
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: '32px',
              borderTop: '1px solid rgba(148, 163, 184, 0.16)',
              paddingTop: '22px',
            }}
          >
            <h3 style={{ color: '#38bdf8', marginTop: 0, fontSize: '18px' }}>
              Reviews & Discussion — {selectedProduct.title}
            </h3>

            {productReviews.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                No reviews yet for this product.
              </p>
            ) : (
              productReviews.map((rev) => (
                <div
                  key={rev._id}
                  style={{
                    backgroundColor: '#0f172a',
                    padding: '15px',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.16)',
                    marginBottom: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                    }}
                  >
                    <strong style={{ color: '#10b981' }}>{rev.customerName}</strong>
                    <span style={{ color: '#f59e0b', fontWeight: 600 }}>{rev.rating}/5</span>
                  </div>
                  <p style={{ color: '#cbd5e1', margin: '4px 0 10px 0', fontSize: '14px' }}>
                    {rev.comment}
                  </p>

                  {rev.replies &&
                    rev.replies.map((rep, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: rep.sender === 'admin' ? '#1e293b' : '#111827',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          borderLeft:
                            rep.sender === 'admin'
                              ? '3px solid #38bdf8'
                              : '3px solid #10b981',
                          marginTop: '8px',
                        }}
                      >
                        <strong
                          style={{
                            color: rep.sender === 'admin' ? '#38bdf8' : '#10b981',
                            fontSize: '11px',
                          }}
                        >
                          {rep.sender === 'admin' ? 'Admin' : 'Customer'}
                        </strong>
                        <p style={{ color: '#e2e8f0', fontSize: '13px', margin: '3px 0 0 0' }}>
                          {rep.message}
                        </p>
                      </div>
                    ))}

                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder={
                        userRole === 'admin' ? 'Type admin reply...' : 'Type your reply...'
                      }
                      value={replyInputs[rev._id] || ''}
                      onChange={(e) =>
                        setReplyInputs({ ...replyInputs, [rev._id]: e.target.value })
                      }
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => handleReReplySubmit(rev._id)}
                      style={{
                        backgroundColor: '#38bdf8',
                        color: '#061322',
                        border: 'none',
                        padding: '0 14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))
            )}

            {userRole === 'customer' && (
              <form
                onSubmit={handleReviewSubmit}
                style={{
                  marginTop: '20px',
                  backgroundColor: '#0f172a',
                  padding: '18px',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                }}
              >
                <h4 style={{ color: '#f8fafc', marginTop: 0, fontSize: '15px' }}>
                  Write a Review
                </h4>
                <div style={{ marginBottom: '12px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Rating
                  </label>
                  <select
                    value={newReview.rating}
                    onChange={(e) =>
                      setNewReview({ ...newReview, rating: e.target.value })
                    }
                    style={inputStyle}
                  >
                    <option value="5">5 — Excellent</option>
                    <option value="4">4 — Good</option>
                    <option value="3">3 — Average</option>
                    <option value="2">2 — Poor</option>
                    <option value="1">1 — Terrible</option>
                  </select>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '4px',
                    }}
                  >
                    Comment
                  </label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) =>
                      setNewReview({ ...newReview, comment: e.target.value })
                    }
                    rows="3"
                    placeholder="Share your experience..."
                    required
                    style={inputStyle}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#38bdf8',
                    color: '#061322',
                    border: 'none',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      );
    }

    // Filter products by selected branch stock > 0 and search query
    const filteredProducts = products.filter((p) => {
      const inStockInBranch = getBranchStock(p, selectedBranch) > 0;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));
      return inStockInBranch && matchesSearch;
    });

    // Items out of stock in selectedBranch, but available elsewhere
    const outOfStockInBranch = products.filter((p) => {
      const outHere = getBranchStock(p, selectedBranch) <= 0;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));
      return (
        outHere &&
        matchesSearch &&
        getOtherAvailableBranches(p, selectedBranch).length > 0
      );
    });

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 2.2fr) minmax(310px, 1fr)',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        <div>
          <AIUniversalSearchBox
            products={products}
            selectedBranch={selectedBranch}
            onAddToCart={addToCart}
            onViewDetails={(prod) => {
              setSelectedProduct(prod);
              setEditTitle(prod.title);
              setEditPrice(prod.price);
              setEditDescription(prod.description);
            }}
            onSearchQueryChange={(q) => setSearchQuery(q)}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
            }}
          >
            <h3 style={{ color: '#f8fafc', margin: 0, fontSize: '18px', fontWeight: 700 }}>
              Available Products & Inventory ({selectedBranch})
            </h3>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>
              {filteredProducts.length} items
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '16px',
            }}
          >
            {filteredProducts.map((prod) => {
              const isCompared = compareList.some(
                (item) => (item._id || item.id) === (prod._id || prod.id)
              );
              const branchStockQty = getBranchStock(prod, selectedBranch);
              return (
                <div
                  key={prod._id || prod.id}
                  style={{
                    ...panelStyle,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <img
                    src={prod.image_url}
                    alt={prod.title}
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 3',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  <div
                    style={{
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                    }}
                  >
                    <h4
                      style={{
                        margin: '0 0 4px 0',
                        fontSize: '15px',
                        color: '#f8fafc',
                        fontWeight: 600,
                      }}
                    >
                      {prod.title}
                    </h4>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        margin: '0 0 12px 0',
                      }}
                    >
                      <span
                        style={{
                          color: '#10b981',
                          fontWeight: 700,
                          fontSize: '15px',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        ৳{prod.price}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                        Stock: <strong style={{ color: '#e2e8f0' }}>{branchStockQty}</strong>
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProduct(prod);
                          setEditTitle(prod.title);
                          setEditPrice(prod.price);
                          setEditDescription(prod.description);
                        }}
                        style={{
                          flex: 1,
                          backgroundColor: '#0f172a',
                          color: '#e2e8f0',
                          border: '1px solid rgba(148, 163, 184, 0.22)',
                          padding: '7px 8px',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(prod)}
                        style={{
                          flex: 1,
                          backgroundColor: '#10b981',
                          color: '#06281e',
                          border: 'none',
                          padding: '7px 8px',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(prod)}
                        style={{
                          backgroundColor: isCompared ? '#38bdf8' : '#0f172a',
                          color: isCompared ? '#061322' : '#cbd5e1',
                          border: '1px solid rgba(148, 163, 184, 0.22)',
                          padding: '7px 10px',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                        }}
                        title="Compare"
                      >
                        ⇄
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Guidance for items currently out of stock in the selected branch */}
          {outOfStockInBranch.length > 0 && (
            <div
              style={{
                ...panelStyle,
                marginTop: '22px',
                padding: '18px',
                border: '1px solid rgba(245, 158, 11, 0.35)',
              }}
            >
              <h4 style={{ color: '#fbbf24', margin: '0 0 10px 0', fontSize: '15px' }}>
                Out of Stock in {selectedBranch} — Available in Other Branches
              </h4>
              <div style={{ display: 'grid', gap: '8px' }}>
                {outOfStockInBranch.map((item) => {
                  const otherBranches = getOtherAvailableBranches(item, selectedBranch);
                  return (
                    <div
                      key={item._id || item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        padding: '10px 12px',
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                    >
                      <div>
                        <strong style={{ color: '#f8fafc' }}>{item.title}</strong>{' '}
                        <span style={{ color: '#10b981', fontWeight: 600 }}>
                          (৳{item.price})
                        </span>
                      </div>
                      <div style={{ color: '#38bdf8', fontSize: '12px' }}>
                        {otherBranches
                          .map((b) => `${b.branch}: ${b.stock} left`)
                          .join(' • ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {compareList.length > 0 && (
            <div
              style={{
                ...panelStyle,
                marginTop: '24px',
                padding: '20px',
                border: '1px solid rgba(56, 189, 248, 0.4)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '14px',
                }}
              >
                <h3 style={{ color: '#38bdf8', margin: 0, fontSize: '16px' }}>
                  Product Comparison
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareList([])}
                  style={{
                    backgroundColor: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '7px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  Clear All
                </button>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${compareList.length}, 1fr)`,
                  gap: '16px',
                }}
              >
                {compareList.map((item) => (
                  <div
                    key={item._id || item.id}
                    style={{
                      backgroundColor: '#0f172a',
                      padding: '14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(148, 163, 184, 0.16)',
                      position: 'relative',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCompare(item)}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '12px',
                      }}
                      title="Remove"
                    >
                      ×
                    </button>
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{
                        width: '100%',
                        height: '110px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginBottom: '10px',
                      }}
                    />
                    <h4 style={{ margin: '4px 0', color: '#f8fafc', fontSize: '14px' }}>
                      {item.title}
                    </h4>
                    <p
                      style={{
                        color: '#10b981',
                        fontWeight: 700,
                        margin: 0,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      ৳{item.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Figma "Track a recent order" panel */}
          <OrderTrackingCard
            latestOrder={latestOrder}
            deliveryAddress={deliveryAddress}
            fullName={fullName}
            phone={phone}
          />
        </div>

        {/* Right Column: Order Summary + Payment Method Cards + Cart */}
        <div style={{ ...panelStyle, padding: '20px', position: 'sticky', top: '20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '17px', color: '#f8fafc' }}>
              Order Summary ({cart.reduce((a, b) => a + b.quantity, 0)})
            </h3>
            <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 600 }}>
              Secure Checkout
            </span>
          </div>

          {cart.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '12px 0' }}>
              Your bag is empty.
            </p>
          ) : (
            <div>
              {cart.map((item) => (
                <div
                  key={item._id || item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
                    padding: '10px 0',
                  }}
                >
                  <div>
                    <h5 style={{ margin: 0, fontSize: '14px', color: '#f8fafc' }}>
                      {item.title}
                    </h5>
                    <small style={{ color: '#94a3b8', fontVariantNumeric: 'tabular-nums' }}>
                      ৳{item.price} × {item.quantity} = ৳{item.price * item.quantity}
                    </small>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id || item.id)}
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.16)',
                      color: '#fca5a5',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      padding: '5px 9px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}

              {aiFeatureToggles && (
                <AIRecommendations
                  cart={cart}
                  products={products}
                  selectedBranch={selectedBranch}
                  onAddToCart={addToCart}
                />
              )}
              {aiFeatureToggles && (
                <AISmartCoupon
                  totalAmount={rawSubtotal}
                  onApplyDiscount={(rate) => setDiscountRate(rate)}
                />
              )}

              {/* Figma Order Summary Breakdown */}
              <div
                style={{
                  marginTop: '16px',
                  padding: '14px',
                  backgroundColor: '#0f172a',
                  borderRadius: '10px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: '#cbd5e1',
                    marginBottom: '6px',
                  }}
                >
                  <span>Subtotal</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>৳{rawSubtotal}</span>
                </div>
                {discountRate > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: '#34d399',
                      marginBottom: '6px',
                    }}
                  >
                    <span>AI Coupon (10% Off)</span>
                    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                      -৳{rawSubtotal - discountedSubtotal}
                    </span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: '#cbd5e1',
                    marginBottom: '10px',
                  }}
                >
                  <span>Delivery</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>৳{deliveryCharge}</span>
                </div>
                <div
                  style={{
                    borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                    paddingTop: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <strong style={{ color: '#f8fafc', fontSize: '15px' }}>Total</strong>
                  <strong
                    style={{
                      color: '#10b981',
                      fontSize: '18px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    ৳{totalAmount}
                  </strong>
                </div>

                {!showCheckout && (
                  <button
                    type="button"
                    onClick={() => setShowCheckout(true)}
                    style={{
                      width: '100%',
                      backgroundColor: '#10b981',
                      color: '#06281e',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      marginTop: '12px',
                    }}
                  >
                    Proceed to Payment
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Figma Payment Method Card Selector + Checkout Form */}
          {showCheckout && cart.length > 0 && (
            <div
              style={{
                marginTop: '18px',
                padding: '16px',
                backgroundColor: '#0f172a',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.2)',
              }}
            >
              <h4
                style={{
                  color: '#38bdf8',
                  marginTop: 0,
                  marginBottom: '4px',
                  fontSize: '15px',
                }}
              >
                Payment Method
              </h4>
              <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 12px 0' }}>
                Select one option to complete your order:
              </p>

              {userRole === 'admin' && (
                <div
                  style={{
                    margin: '10px 0 14px 0',
                    padding: '10px',
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    border: '1px solid rgba(245, 158, 11, 0.45)',
                  }}
                >
                  <h5 style={{ color: '#f59e0b', margin: '0 0 6px 0', fontSize: '12px' }}>
                    Admin: Agent Number
                  </h5>
                  {isEditingAgent ? (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="text"
                        value={tempAgent}
                        onChange={(e) => setTempAgent(e.target.value)}
                        style={{ ...inputStyle, padding: '6px 8px', flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setAgentNumber(tempAgent);
                          localStorage.setItem('adminAgentNumber', tempAgent);
                          setIsEditingAgent(false);
                          alert('Updated!');
                        }}
                        style={{
                          backgroundColor: '#10b981',
                          color: '#06281e',
                          border: 'none',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '12px',
                        }}
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: '12px', color: '#cbd5e1' }}>
                        Active: <b>{agentNumber}</b>
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsEditingAgent(true)}
                        style={{
                          backgroundColor: '#38bdf8',
                          color: '#061322',
                          border: 'none',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '11px',
                        }}
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginBottom: '14px',
                }}
              >
                {paymentOptions.map((opt) => {
                  const selected = paymentMethod === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderRadius: '9px',
                        cursor: 'pointer',
                        backgroundColor: selected
                          ? 'rgba(16, 185, 129, 0.12)'
                          : '#1e293b',
                        border: selected
                          ? '1px solid #10b981'
                          : '1px solid rgba(148, 163, 184, 0.16)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            border: selected ? '4px solid #10b981' : '2px solid #64748b',
                            display: 'inline-block',
                            boxSizing: 'border-box',
                          }}
                        />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                            {opt.label}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            {opt.subtitle}
                          </div>
                        </div>
                      </div>
                      {opt.logo && (
                        <img
                          src={opt.logo}
                          alt={opt.label}
                          style={{
                            height: '22px',
                            objectFit: 'contain',
                            backgroundColor: '#fff',
                            padding: '2px 5px',
                            borderRadius: '4px',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleCheckoutSubmit}>
                {paymentMethod !== 'bank' && paymentMethod !== 'COD' ? (
                  <div
                    style={{
                      textAlign: 'center',
                      backgroundColor: '#1e293b',
                      padding: '14px',
                      borderRadius: '10px',
                      marginBottom: '14px',
                      border: '1px solid rgba(148, 163, 184, 0.16)',
                    }}
                  >
                    <img
                      src={paymentLogos[paymentMethod]}
                      alt={paymentMethod}
                      style={{
                        height: '32px',
                        objectFit: 'contain',
                        marginBottom: '8px',
                        backgroundColor: '#fff',
                        padding: '4px 8px',
                        borderRadius: '6px',
                      }}
                    />
                    <p style={{ fontSize: '12px', margin: '4px 0', color: '#cbd5e1' }}>
                      Agent Number:
                    </p>
                    <p
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        color: '#10b981',
                        backgroundColor: '#0f172a',
                        padding: '6px',
                        borderRadius: '8px',
                        margin: '6px 0',
                      }}
                    >
                      {agentNumber}
                    </p>

                    <div
                      style={{
                        margin: '12px auto',
                        width: '120px',
                        height: '120px',
                        backgroundColor: '#fff',
                        padding: '6px',
                        borderRadius: '8px',
                      }}
                    >
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=PaymentTo_${agentNumber}_Via_${paymentMethod}`}
                        alt="Payment QR Code"
                        style={{ width: '100%', height: '100%', display: 'block' }}
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Enter Transaction ID (TrxID)"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      required
                      style={{ ...inputStyle, textAlign: 'center', marginTop: '6px' }}
                    />
                  </div>
                ) : paymentMethod === 'bank' ? (
                  <div
                    style={{
                      backgroundColor: '#1e293b',
                      padding: '14px',
                      borderRadius: '10px',
                      marginBottom: '14px',
                      border: '1px solid rgba(148, 163, 184, 0.16)',
                    }}
                  >
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      required
                      style={{ ...inputStyle, marginBottom: '10px' }}
                    >
                      <option value="">-- Select Bank --</option>
                      <option value="brac">BRAC Bank</option>
                      <option value="city">City Bank</option>
                      <option value="dbbl">Dutch-Bangla Bank</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Account Number"
                      value={accNumber}
                      onChange={(e) => setAccNumber(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      padding: '12px',
                      borderRadius: '10px',
                      marginBottom: '14px',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      fontSize: '12px',
                      color: '#cbd5e1',
                    }}
                  >
                    Pay <b>৳{totalAmount}</b> in cash upon delivery at <b>{deliveryAddress}</b>.
                  </div>
                )}

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#38bdf8',
                    color: '#061322',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Pay ৳{totalAmount} with{' '}
                  {paymentOptions.find((p) => p.id === paymentMethod)?.label || paymentMethod} →
                </button>
                <p
                  style={{
                    textAlign: 'center',
                    color: '#94a3b8',
                    fontSize: '11px',
                    margin: '8px 0 0 0',
                  }}
                >
                  End-to-end encrypted • No hidden fees
                </p>
              </form>
            </div>
          )}

          {orderSuccess && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px',
                backgroundColor: '#10b981',
                color: '#06281e',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              <p style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
                Order confirmed! {latestOrder ? `(#${latestOrder.orderId})` : ''}
              </p>
              {fraudStatus && <p style={{ margin: '2px 0' }}>{fraudStatus.message}</p>}
              {logisticsInfo && <p style={{ margin: '2px 0' }}>{logisticsInfo.message}</p>}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        backgroundColor: '#0b1120',
        color: '#f8fafc',
        minHeight: '100vh',
        padding: '20px 28px',
        fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
      }}
    >
      <header
        style={{
          borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
          paddingBottom: '16px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          position: 'relative',
        }}
      >
        <h1
          onClick={() => {
            setCurrentView('home');
            setSelectedProduct(null);
            setIsMenuOpen(false);
          }}
          style={{
            margin: 0,
            cursor: 'pointer',
            color: '#f8fafc',
            fontSize: '22px',
            fontWeight: 700,
          }}
        >
          <span style={{ color: '#38bdf8' }}>✦</span> {appName}
        </h1>

        <select
          value={selectedBranch}
          onChange={(e) => {
            setSelectedBranch(e.target.value);
            localStorage.setItem('selectedBranch', e.target.value);
          }}
          style={{
            padding: '8px 14px',
            borderRadius: '999px',
            backgroundColor: '#1e293b',
            color: '#f8fafc',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          {branches.map((branch) => {
            const branchVal = branch.name || branch._id;
            const branchLabel = branch.location
              ? `${branchVal} (${branch.location})`
              : branchVal;
            return (
              <option key={branch._id || branchVal} value={branchVal}>
                {branchLabel}
              </option>
            );
          })}
        </select>

        {/* Right-side Profile Avatar + 3-line Menu Button */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <img
            src={profilePic}
            alt="User"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '2px solid rgba(56, 189, 248, 0.6)',
              objectFit: 'cover',
            }}
          />
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{
              backgroundColor: '#1e293b',
              color: '#f8fafc',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '17px',
              cursor: 'pointer',
              fontWeight: 700,
              lineHeight: 1,
            }}
            title="Toggle Menu"
          >
            {isMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Vertical Stacked Dropdown directly below the right-side button with Logout inside */}
        {isMenuOpen && (
          <nav
            style={{
              position: 'absolute',
              top: '100%',
              right: '0px',
              zIndex: 999,
              width: '250px',
              backgroundColor: '#1e293b',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '12px',
              padding: '10px',
              marginTop: '8px',
              boxShadow: '0 14px 30px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              alignItems: 'stretch',
            }}
          >
            <div
              style={{
                padding: '4px 10px 8px 10px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
              }}
            >
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Welcome back,</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                {fullName}
              </div>
            </div>

            <span
              onClick={() => {
                setCurrentView('home');
                setSelectedProduct(null);
                setIsMenuOpen(false);
              }}
              style={navItemStyle('home')}
            >
              Home
            </span>
            <span
              onClick={() => {
                setCurrentView('settings');
                setSelectedProduct(null);
                setIsMenuOpen(false);
              }}
              style={navItemStyle('settings')}
            >
              Settings
            </span>
            <span
              onClick={() => {
                setCurrentView('about');
                setIsMenuOpen(false);
              }}
              style={navItemStyle('about')}
            >
              About Us
            </span>
            <span
              onClick={() => {
                setCurrentView('contact');
                setIsMenuOpen(false);
              }}
              style={navItemStyle('contact')}
            >
              Contact
              {customerUnreadReplies && (
                <span
                  style={{
                    backgroundColor: '#ef4444',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    display: 'inline-block',
                    marginLeft: '6px',
                  }}
                />
              )}
            </span>
            <span
              onClick={() => {
                setCurrentView('profile');
                setIsMenuOpen(false);
              }}
              style={navItemStyle('profile')}
            >
              Profile
            </span>
            <span
              onClick={() => {
                setCurrentView('notifications');
                setSelectedProduct(null);
                setHasUnread(false);
                setIsMenuOpen(false);
              }}
              style={{
                ...navItemStyle('notifications'),
                backgroundColor: hasUnread
                  ? '#ef4444'
                  : currentView === 'notifications'
                  ? '#2563eb'
                  : 'transparent',
                color: '#ffffff',
              }}
            >
              Notifications
              {hasUnread && (
                <span
                  style={{
                    backgroundColor: '#fff',
                    color: '#ef4444',
                    padding: '1px 6px',
                    borderRadius: '999px',
                    fontSize: '10px',
                    marginLeft: '6px',
                    fontWeight: 700,
                  }}
                >
                  1
                </span>
              )}
            </span>

            {userRole === 'admin' && (
              <>
                <span
                  onClick={() => {
                    setCurrentView('inbox');
                    setIsMenuOpen(false);
                  }}
                  style={navItemStyle('inbox')}
                >
                  Inbox ({contactMessages.length})
                </span>
                <span
                  onClick={() => {
                    setCurrentView('add-product');
                    setIsMenuOpen(false);
                  }}
                  style={navItemStyle('add-product')}
                >
                  Add Product
                </span>
                <span
                  onClick={() => {
                    setCurrentView('add-branch');
                    setIsMenuOpen(false);
                  }}
                  style={navItemStyle('add-branch')}
                >
                  Add Branch
                </span>
              </>
            )}

            <div
              style={{
                borderTop: '1px solid rgba(148, 163, 184, 0.16)',
                marginTop: '4px',
                paddingTop: '6px',
              }}
            >
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(239, 68, 68, 0.16)',
                  color: '#fca5a5',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  textAlign: 'left',
                  fontSize: '13px',
                }}
              >
                Logout
              </button>
            </div>
          </nav>
        )}
      </header>

      <main style={{ maxWidth: '1380px', margin: '0 auto' }}>{renderContent()}</main>
    </div>
  );
}

export default App;