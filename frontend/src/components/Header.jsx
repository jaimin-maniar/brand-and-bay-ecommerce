import { useEffect, useState } from "react";
import { FaUser, FaShoppingCart, FaSearch } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get("/categories/getCategories");
        setCategories(res.data || []);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);
  useEffect(() => {}, [categories]);
  const navItems = [
    { name: "Kids", path: "/collection/kids" },
    { name: "Men", path: "/collection?gender=male" },
    { name: "Women", path: "/collection?gender=female" },
    { name: "Accessories", path: "/collection/accessories" },
  ];

  const handleCategoryClick = (name) => {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    navigate(`/collection?category=${slug}`);
    setShowDropdown(false);
  };

  const handleGenderClick = (gender) => {
    navigate(`/collection?gender=${gender}`);
    setShowDropdown(false);
  };

  return (
    <header className="w-full fixed top-0 z-50 bg-white shadow-sm">
      {/* Top black bar */}
      <div className="w-full h-8 bg-black"></div>

      {/* Main header */}
      <div className="flex items-center justify-between px-10 lg:px-40 py-4 bg-white">
        {/* Logo & Navigation */}
        <div className="flex items-center space-x-8">
          <div className="text-2xl font-bold text-black">MyStore</div>

          <nav className="hidden md:flex items-center space-x-6 relative">
            {/* Collection with dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              {/* Collection Button */}
              <span
                role="button"
                onClick={() => navigate("/collection")}
                className={` group cursor-pointer text-black hover:text-gray-700 transition-all relative `}
              >
                Collection
                <span
                  className={`absolute bottom-[-4px] left-0 h-[2px] bg-black transition-all duration-300 ease-in-out group-hover:w-full w-0`}
                ></span>
              </span>

              {/* Invisible hover bridge */}
              <div className="absolute top-full left-0 w-full h-2 z-40"></div>

              {/* Dropdown */}
              {showDropdown && (
                <div className="absolute top-[calc(100%+0.5rem)] left-0 bg-white shadow-lg border rounded-lg w-64 z-50 p-4 grid grid-cols-2 gap-4 text-sm">
                  {/* Categories */}
                  <div>
                    <h4 className="font-semibold mb-2">Shop By Category</h4>
                    <ul className="space-y-1 max-h-40 overflow-y-auto pr-1">
                      {categories.map((cat) => (
                        <li
                          key={cat._id}
                          onClick={() => handleCategoryClick(cat.name)}
                          className="cursor-pointer hover:font-bold hover:text-black transition-all duration-200"
                        >
                          {cat.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Static nav links */}
            {navItems.map((item) => {
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`group relative text-black transition-all duration-300  hover:text-gray-700`}
                >
                  {item.name}
                  <span
                    className={`absolute bottom-[-4px] left-0 h-[2px] bg-black transition-all duration-300 ease-in-out w-0 group-hover:w-full `}
                  ></span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Search & Icons */}
        <div className="flex items-center space-x-4">
          <div className="relative hidden md:block">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && search.trim()) {
                  navigate(
                    `/collection?search=${encodeURIComponent(search.trim())}`
                  );
                }
              }}
              className="pl-10 pr-4 py-1.5 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-black transition-all"
            />
            <FaSearch className="absolute left-3 top-2.5 text-gray-500 text-sm" />
          </div>
          {/* Profile */}
          <div
            className="relative"
            onMouseEnter={() => setShowProfileMenu(true)}
            onMouseLeave={() => setShowProfileMenu(false)}
          >
            <button className="p-2 rounded-full hover:bg-gray-100 transition duration-200 text-black text-xl">
              <FaUser />
            </button>
            <div className="absolute top-full right-0 w-12 h-3 z-40"></div>
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg border rounded-md z-50">
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                  onClick={() => {
                    navigate("/profile");
                    setShowProfileMenu(false);
                  }}
                >
                  Profile
                </button>
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                  onClick={() => {
                    setShowLogoutModal(true);
                    setShowProfileMenu(false);
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <button
            className="p-2 rounded-full hover:bg-gray-100 transition duration-200 text-black text-xl"
            onClick={() => navigate("/cart")}
          >
            <FaShoppingCart />
          </button>
        </div>
      </div>
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg w-80">
            <h2 className="text-lg font-semibold mb-4">Confirm Logout</h2>
            <p className="mb-4">Are you sure you want to logout?</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 text-gray-700 hover:underline"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await logout(); // This should handle cookie removal or API call
                    setShowLogoutModal(false);
                    navigate("/login");
                  } catch (err) {
                    console.error("Logout failed", err);
                  }
                }}
                className="px-4 py-2 bg-black text-white rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
