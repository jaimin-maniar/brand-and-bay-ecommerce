import CategoryForm from "../components/CategoryForm";
import ViewCategoriesAdmin from "../components/ViewCategoriesAdmin";
import { useAuth } from "../contexts/AuthContext";
import { Routes, Route, Link } from "react-router-dom";
import { motion } from "framer-motion";
import BrandForm from "../components/BrandForm";
import ViewBrandsAdmin from "../components/ViewBrandsAdmin";
import ProductForm from "../components/ProductForm";
import ViewProductsAdmin from "../components/ViewProductsAdmin";
import HeroImageForm from "../components/HeroImageForm";
import ViewHeroImagesAdmin from "../components/ViewHeroImagesAdmin";

const AdminDashboard = () => {
  const { user } = useAuth();

  console.log("Admin Dashboard User:", user);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <motion.h2
          className="text-2xl font-semibold mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Admin Dashboard
        </motion.h2>

        <motion.p
          className="mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Welcome, {user?.name}!
        </motion.p>

        <motion.nav
          className="flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/admin/categories/create"
              className="text-blue-600 underline"
            >
              Create Categories
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/admin/categories/view"
              className="text-blue-600 underline"
            >
              View Categories
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/admin/brands/view" className="text-blue-600 underline">
              View Brands
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/admin/brands/create" className="text-blue-600 underline">
              Create Brands
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/admin/products/create"
              className="text-blue-600 underline"
            >
              Create Product
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/admin/products/edit" className="text-blue-600 underline">
              Edit Product
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/admin/heroImages/create"
              className="text-blue-600 underline"
            >
              Create Hero Image
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/admin/heroImages/view"
              className="text-blue-600 underline"
            >
              View Hero Images
            </Link>
          </motion.div>
        </motion.nav>
      </motion.div>
      <Routes>
        <Route path="categories/create" element={<CategoryForm />} />
        <Route path="categories/view" element={<ViewCategoriesAdmin />} />
        <Route path="brands/create" element={<BrandForm />} />
        <Route path="brands/view" element={<ViewBrandsAdmin />} />
        <Route path="products/create" element={<ProductForm />} />
        <Route path="products/edit" element={<ViewProductsAdmin />} />
        <Route
          path="heroImages/create"
          element={
            <div className="p-4">
              <h2 className="text-xl font-semibold mb-4">Create Hero Image</h2>
              <HeroImageForm />
            </div>
          }
        />
        <Route
          path="heroImages/view"
          element={
            <div className="p-4">
              <h2 className="text-xl font-semibold mb-4">View Hero Images</h2>
              <ViewHeroImagesAdmin />
            </div>
          }
        />
      </Routes>
    </div>
  );
};

export default AdminDashboard;
