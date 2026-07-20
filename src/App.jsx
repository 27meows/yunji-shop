import { useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import './App.css'
import { auth, isFirebaseConfigured } from './firebase'

const STORAGE_KEY = 'yunji-shop-cart'

const products = [
  {
    id: 1,
    name: '파스텔 노트 세트',
    price: 8500,
    description: '수업 필기와 아이디어 정리에 좋은 부드러운 색감의 노트 3종 세트',
    icon: '📒',
    color: '#ffe7a8',
  },
  {
    id: 2,
    name: '데스크 미니 조명',
    price: 18900,
    description: '책상 위를 환하게 밝혀 주는 작고 깔끔한 무드 조명',
    icon: '💡',
    color: '#dff7ec',
  },
  {
    id: 3,
    name: '케이블 정리 클립',
    price: 5900,
    description: '충전 케이블과 이어폰 선을 깔끔하게 고정하는 생활소품',
    icon: '🔌',
    color: '#dceeff',
  },
  {
    id: 4,
    name: '마우스 패드',
    price: 12000,
    description: '손목이 편하고 책상 분위기를 살려 주는 넓은 패드',
    icon: '🖱️',
    color: '#f1e5ff',
  },
  {
    id: 5,
    name: '텀블러 파우치',
    price: 9800,
    description: '외출할 때 텀블러를 안전하게 담을 수 있는 가벼운 파우치',
    icon: '🥤',
    color: '#ffe1df',
  },
  {
    id: 6,
    name: '스마트폰 거치대',
    price: 14900,
    description: '영상 시청과 화상 통화에 편리한 접이식 디지털 액세서리',
    icon: '📱',
    color: '#e5f0d8',
  },
]

function formatPrice(price) {
  return price.toLocaleString('ko-KR') + '원'
}

function getInitialCart() {
  const savedCart = localStorage.getItem(STORAGE_KEY)

  if (!savedCart) {
    return []
  }

  try {
    return JSON.parse(savedCart)
  } catch {
    return []
  }
}

function App() {
  const [cart, setCart] = useState(getInitialCart)
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!auth) {
      return undefined
    }

    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
  }, [])

  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((productItem) => productItem.id === item.id)
          return product ? { ...product, quantity: item.quantity } : null
        })
        .filter(Boolean),
    [cart],
  )

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  const addToCart = (productId) => {
    setCart((currentCart) => {
      const selectedItem = currentCart.find((item) => item.id === productId)

      if (selectedItem) {
        return currentCart.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...currentCart, { id: productId, quantity: 1 }]
    })
  }

  const increaseQuantity = (productId) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    )
  }

  const decreaseQuantity = (productId) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const removeFromCart = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId),
    )
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthMessage('')

    if (!auth) {
      setAuthMessage('Firebase 환경변수 설정이 필요합니다.')
      return
    }

    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password)
        setAuthMessage('회원가입이 완료되었습니다.')
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        setAuthMessage('로그인되었습니다.')
      }

      setEmail('')
      setPassword('')
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        setAuthMessage('이미 가입된 이메일입니다.')
      } else if (error.code === 'auth/invalid-credential') {
        setAuthMessage('이메일 또는 비밀번호를 확인해 주세요.')
      } else if (error.code === 'auth/weak-password') {
        setAuthMessage('비밀번호는 6자 이상 입력해 주세요.')
      } else {
        setAuthMessage('인증 처리 중 오류가 발생했습니다.')
      }
    }
  }

  const handleLogout = async () => {
    if (!auth) {
      return
    }

    await signOut(auth)
    setAuthMessage('로그아웃되었습니다.')
  }

  return (
    <main className="shop-page">
      <header className="shop-header">
        <div>
          <p className="header-label">과제용 미니 쇼핑몰</p>
          <h1>Yunji Shop</h1>
          <p className="header-description">
            문구, 생활소품, 디지털 액세서리를 담은 간단한 장바구니 앱입니다.
          </p>
        </div>

        <div className="header-side">
          <section className="auth-card" aria-labelledby="auth-title">
            <h2 id="auth-title">로그인</h2>

            {!isFirebaseConfigured ? (
              <p className="auth-notice">
                Firebase 환경변수를 설정하면 로그인 기능을 사용할 수 있습니다.
              </p>
            ) : user ? (
              <div className="user-box">
                <span>로그인한 사용자</span>
                <strong>{user.email}</strong>
                <button type="button" onClick={handleLogout}>
                  로그아웃
                </button>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleAuthSubmit}>
                <div className="auth-tabs" aria-label="인증 방식 선택">
                  <button
                    type="button"
                    className={authMode === 'login' ? 'active' : ''}
                    onClick={() => setAuthMode('login')}
                  >
                    로그인
                  </button>
                  <button
                    type="button"
                    className={authMode === 'signup' ? 'active' : ''}
                    onClick={() => setAuthMode('signup')}
                  >
                    회원가입
                  </button>
                </div>

                <label>
                  이메일
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="email@example.com"
                    required
                  />
                </label>
                <label>
                  비밀번호
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="6자 이상"
                    required
                    minLength="6"
                  />
                </label>
                <button type="submit">
                  {authMode === 'signup' ? '회원가입하기' : '로그인하기'}
                </button>
              </form>
            )}

            {authMessage && <p className="auth-message">{authMessage}</p>}
          </section>

          <div className="cart-summary" aria-label="장바구니 요약">
            <span>총 상품 수</span>
            <strong>{totalCount}개</strong>
            <span>총 금액</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </div>
      </header>

      <section className="content-layout">
        <section className="product-section" aria-labelledby="product-title">
          <div className="section-title-row">
            <h2 id="product-title">상품 목록</h2>
            <span>{products.length}개 상품</span>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div
                  className="product-image"
                  style={{ backgroundColor: product.color }}
                  aria-hidden="true"
                >
                  <span>{product.icon}</span>
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
                <button type="button" onClick={() => addToCart(product.id)}>
                  장바구니 담기
                </button>
              </article>
            ))}
          </div>
        </section>

        <aside className="cart-panel" aria-labelledby="cart-title">
          <div className="section-title-row">
            <h2 id="cart-title">장바구니</h2>
            <span>{totalCount}개 담김</span>
          </div>

          {cartItems.length === 0 ? (
            <p className="empty-cart">아직 담은 상품이 없습니다.</p>
          ) : (
            <div className="cart-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-item-top">
                    <div>
                      <h3>{item.name}</h3>
                      <p>{formatPrice(item.price)}</p>
                    </div>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => removeFromCart(item.id)}
                    >
                      삭제
                    </button>
                  </div>

                  <div className="quantity-row">
                    <div className="quantity-controls">
                      <button
                        type="button"
                        aria-label={`${item.name} 수량 감소`}
                        onClick={() => decreaseQuantity(item.id)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`${item.name} 수량 증가`}
                        onClick={() => increaseQuantity(item.id)}
                      >
                        +
                      </button>
                    </div>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="total-box">
            <span>결제 예정 금액</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default App
