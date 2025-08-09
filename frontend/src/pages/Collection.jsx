import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  X,
  ChevronDown,
  Grid,
  List,
  Loader2,
  AlertCircle,
} from "lucide-react";
import API from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";

const Collection = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState({
    brand: true,
    category: true,
    size: true,
    color: true,
    price: true,
    discount: true,
    sort: true,
    gender: true,
  });

  const [filters, setFilters] = useState({
    brand: [],
    category: [],
    size: [],
    color: [],
    minPrice: "",
    maxPrice: "",
    minDiscount: "",
    maxDiscount: "",
    sort: "createdAt:desc",
    gender: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });

  const filterOptions = {
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
    colors: [
      "Red",
      "Blue",
      "Black",
      "White",
      "Green",
      "Yellow",
      "Pink",
      "Purple",
      "Orange",
      "Gray",
      "Brown",
    ],
    sortOptions: [
      { value: "createdAt:desc", label: "Newest First" },
      { value: "createdAt:asc", label: "Oldest First" },
      { value: "price:asc", label: "Price: Low to High" },
      { value: "price:desc", label: "Price: High to Low" },
      { value: "title:asc", label: "Name: A to Z" },
      { value: "title:desc", label: "Name: Z to A" },
    ],
  };
  const updateSearchParams = (newFilters, searchValue = searchInput) => {
    const params = new URLSearchParams();

    if (searchValue) params.set("search", searchValue);
    if (newFilters.brand.length)
      newFilters.brand.forEach((b) => params.append("brand", b));
    if (newFilters.category.length)
      newFilters.category.forEach((c) => params.append("category", c));
    if (newFilters.size.length)
      newFilters.size.forEach((s) => params.append("size", s));
    if (newFilters.color.length)
      newFilters.color.forEach((c) => params.append("color", c));
    if (newFilters.minPrice) params.set("minPrice", newFilters.minPrice);
    if (newFilters.maxPrice) params.set("maxPrice", newFilters.maxPrice);
    if (newFilters.minDiscount)
      params.set("minDiscount", newFilters.minDiscount);
    if (newFilters.maxDiscount)
      params.set("maxDiscount", newFilters.maxDiscount);
    if (newFilters.sort) params.set("sort", newFilters.sort);
    if (newFilters.gender) params.set("gender", newFilters.gender);

    navigate(`/collection?${params.toString()}`);
  };

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchInput) params.append("search", searchInput);
      if (filters.brand.length) params.append("brand", filters.brand.join(","));
      if (filters.category.length)
        params.append("category", filters.category.join(","));
      if (filters.size.length) params.append("size", filters.size.join(","));
      if (filters.color.length) params.append("color", filters.color.join(","));
      if (filters.minPrice) params.append("minPrice", filters.minPrice);
      if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
      if (filters.minDiscount)
        params.append("minDiscount", filters.minDiscount);
      if (filters.maxDiscount)
        params.append("maxDiscount", filters.maxDiscount);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.gender) params.append("gender", filters.gender);

      params.append("page", pagination.page.toString());
      params.append("limit", pagination.limit.toString());

      const response = await API.get(
        `/products/getProducts?${params.toString()}`
      );

      setProducts(response.data.products || []);
      setPagination((prev) => ({
        ...prev,
        total: response.data.total || 0,
        pages: response.data.pages || 0,
      }));
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to fetch products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [
    searchInput,
    filters.brand.toString(),
    filters.category.toString(),
    filters.size.toString(),
    filters.color.toString(),
    filters.minPrice,
    filters.maxPrice,
    filters.minDiscount,
    filters.maxDiscount,
    filters.sort,
    filters.gender,
    pagination.page,
    pagination.limit,
  ]);
  useEffect(() => {
    updateSearchParams(filters, searchInput);
  }, [filters, searchInput]);
  useEffect(() => {
    const genderParam = searchParams.get("gender") || "";
    const categoryParam = searchParams.getAll("category");
    const brandParam = searchParams.getAll("brand");
    const sizeParam = searchParams.getAll("size");
    const colorParam = searchParams.getAll("color");
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const minDiscount = searchParams.get("minDiscount") || "";
    const maxDiscount = searchParams.get("maxDiscount") || "";
    const sort = searchParams.get("sort") || "createdAt:desc";

    setFilters({
      brand: brandParam,
      category: categoryParam,
      size: sizeParam,
      color: colorParam,
      minPrice,
      maxPrice,
      minDiscount,
      maxDiscount,
      sort,
      gender: genderParam,
    });

    setSearchInput(searchParams.get("search") || "");
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [searchParams]);

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [brandsResponse, categoriesResponse] = await Promise.all([
          API.get("/brands/getBrands"),
          API.get("/categories/getCategories"),
        ]);
        setBrands(brandsResponse.data.brands || brandsResponse.data || []);
        setCategories(
          categoriesResponse.data.categories || categoriesResponse.data || []
        );
      } catch (err) {
        console.error("Error fetching filter data:", err);
      }
    };
    fetchFilterData();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPagination((prev) => ({ ...prev, page: 1 }));
      fetchProducts();
    }, 500);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput]);

  useEffect(() => {
    fetchProducts();
  }, [
    filters.brand,
    filters.category,
    filters.size,
    filters.color,
    filters.minPrice,
    filters.maxPrice,
    filters.minDiscount,
    filters.maxDiscount,
    filters.sort,
    pagination.page,
    filters.gender,
  ]);

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      if (
        [
          "minPrice",
          "maxPrice",
          "minDiscount",
          "maxDiscount",
          "sort",
          "gender",
        ].includes(filterType)
      ) {
        newFilters[filterType] = value;
      } else {
        const current = newFilters[filterType] || [];
        newFilters[filterType] = current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value];
      }
      return newFilters;
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilters({
      brand: [],
      category: [],
      size: [],
      color: [],
      minPrice: "",
      maxPrice: "",
      minDiscount: "",
      maxDiscount: "",
      sort: "createdAt:desc",
    });
    setPagination({ page: 1, limit: 12, total: 0, pages: 0 });
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen p-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <h1 className="text-2xl font-bold">Products</h1>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              <Filter className="w-4 h-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>

            <div className="hidden sm:flex gap-1"></div>
          </div>
        </div>
      </div>

      {/* Main content with filters and products */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters Panel */}
        {showFilters && (
          <div className="w-full md:w-72 bg-white p-4 rounded-lg shadow border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Filters</h2>
              <div className="flex gap-2">
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="md:hidden text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {/* Sort By */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("sort")}
                >
                  <span>Sort By</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.sort ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.sort && (
                  <select
                    value={filters.sort}
                    onChange={(e) => handleFilterChange("sort", e.target.value)}
                    className="w-full p-2 border rounded"
                  >
                    {filterOptions.sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Brand */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("brand")}
                >
                  <span>Brand</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.brand ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.brand && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {brands.map((brand) => (
                      <label
                        key={brand._id}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={filters.brand.includes(brand.name)}
                          onChange={() =>
                            handleFilterChange("brand", brand.name)
                          }
                          className="rounded text-blue-600"
                        />
                        <span>{brand.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Category */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("category")}
                >
                  <span>Category</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.category ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.category && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {categories.map((category) => (
                      <label
                        key={category._id}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={filters.category.includes(category.name)}
                          onChange={() =>
                            handleFilterChange("category", category.name)
                          }
                          className="rounded text-blue-600"
                        />
                        <span>{category.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Size */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("size")}
                >
                  <span>Size</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.size ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.size && (
                  <div className="flex flex-wrap gap-2">
                    {filterOptions.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => handleFilterChange("size", size)}
                        className={`px-3 py-1 border rounded-full text-sm ${
                          filters.size.includes(size)
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Color */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("color")}
                >
                  <span>Color</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.color ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.color && (
                  <div className="flex flex-wrap gap-2">
                    {filterOptions.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleFilterChange("color", color)}
                        className={`w-8 h-8 rounded-full border ${
                          filters.color.includes(color)
                            ? "ring-2 ring-offset-2 ring-blue-500"
                            : ""
                        }`}
                        style={{ backgroundColor: color.toLowerCase() }}
                        title={color}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Price Range */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("price")}
                >
                  <span>Price Range ($)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.price ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.price && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) =>
                        handleFilterChange("minPrice", e.target.value)
                      }
                      className="w-full p-2 border rounded"
                      min="0"
                    />
                    <span className="self-center">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        handleFilterChange("maxPrice", e.target.value)
                      }
                      className="w-full p-2 border rounded"
                      min="0"
                    />
                  </div>
                )}
              </div>
              {/* Gender */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("gender")}
                >
                  <span>Gender</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.gender ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.gender && (
                  <div className="space-y-2">
                    {["male", "female", "unisex"].map((genderOption) => (
                      <label
                        key={genderOption}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={genderOption.toLowerCase()}
                          checked={
                            filters.gender === genderOption.toLowerCase()
                          }
                          onChange={() => {
                            handleFilterChange(
                              "gender",
                              genderOption.toLowerCase()
                            );
                          }}
                          className="text-blue-600"
                        />
                        <span>{genderOption}</span>
                      </label>
                    ))}
                    <button
                      onClick={() => handleFilterChange("gender", "")}
                      className="text-sm text-blue-500 hover:underline ml-1"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {/* Discount Range */}
              <div>
                <h3
                  className="font-semibold mb-2 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleSection("discount")}
                >
                  <span>Discount (%)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.discount ? "rotate-180" : ""
                    }`}
                  />
                </h3>
                {expandedSections.discount && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minDiscount}
                      onChange={(e) =>
                        handleFilterChange("minDiscount", e.target.value)
                      }
                      className="w-full p-2 border rounded"
                      min="0"
                      max="100"
                    />
                    <span className="self-center">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxDiscount}
                      onChange={(e) =>
                        handleFilterChange("maxDiscount", e.target.value)
                      }
                      className="w-full p-2 border rounded"
                      min="0"
                      max="100"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className={`flex-1 ${showFilters ? "md:ml-0" : ""}`}>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600">
              {loading
                ? "Loading products..."
                : error
                ? "Error loading products"
                : `${pagination.total} product${
                    pagination.total === 1 ? "" : "s"
                  } found`}
            </p>
            <div className="flex items-center gap-4">
              <div className="sm:hidden flex gap-1"></div>
            </div>
          </div>

          {/* Loading, error, and product display */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="animate-spin w-8 h-8 text-blue-500" />
            </div>
          ) : error ? (
            <div className="text-center text-red-600 flex items-center justify-center gap-2 py-10">
              <AlertCircle className="w-6 h-6" /> {error}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center text-gray-600 py-10">
              No products found. Try changing your filters.
            </div>
          ) : (
            <>
              <div
                className={
                  "grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 "
                }
              >
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center mt-8 gap-1">
                  <button
                    onClick={() =>
                      handlePageChange(Math.max(1, pagination.page - 1))
                    }
                    disabled={pagination.page === 1}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                  >
                    Prev
                  </button>

                  {Array.from(
                    { length: Math.min(5, pagination.pages) },
                    (_, i) => {
                      let pageNum;
                      if (pagination.pages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page > pagination.pages - 3) {
                        pageNum = pagination.pages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-4 py-1 border ${
                            pageNum === pagination.page
                              ? "bg-blue-600 text-white"
                              : "bg-white text-gray-700"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}

                  {pagination.pages > 5 &&
                    pagination.page < pagination.pages - 2 && (
                      <span className="px-2 py-1">...</span>
                    )}

                  {pagination.pages > 5 &&
                    pagination.page < pagination.pages - 2 && (
                      <button
                        onClick={() => handlePageChange(pagination.pages)}
                        className={`px-4 py-1 border ${
                          pagination.pages === pagination.page
                            ? "bg-blue-600 text-white"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        {pagination.pages}
                      </button>
                    )}

                  <button
                    onClick={() =>
                      handlePageChange(
                        Math.min(pagination.pages, pagination.page + 1)
                      )
                    }
                    disabled={pagination.page === pagination.pages}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collection;
