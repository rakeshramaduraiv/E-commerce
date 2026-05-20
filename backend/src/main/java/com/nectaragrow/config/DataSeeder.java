package com.nectaragrow.config;

import com.nectaragrow.entity.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
@SuppressWarnings("null")
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedCategories();
        seedProducts();
    }

    private void seedUsers() {
        createUser("Super Admin", "admin@nectaragrow.com", "Admin@123", User.Role.ROLE_ADMIN, "Nectar Agrow Trading Corp", null);
        createUser("Fresh Supplies", "vendor@test.com", "Vendor@123", User.Role.ROLE_VENDOR, "Fresh Supplies Pvt Ltd", "9876543210");
        createUser("Organic Farms", "vendor2@test.com", "Vendor@123", User.Role.ROLE_VENDOR, "Organic Farms India", "9876543212");
        createUser("Rahul Sharma", "buyer@test.com", "Buyer@123", User.Role.ROLE_BUYER, "Metro Retail Corp", "9876543211");
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) return;
        Category grains = cat("Grains & Cereals", "grains-cereals", "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200", null);
        cat("Rice", "rice", null, grains);
        cat("Wheat & Flour", "wheat-flour", null, grains);

        Category spices = cat("Spices & Masala", "spices-masala", "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200", null);
        cat("Whole Spices", "whole-spices", null, spices);
        cat("Ground Spices", "ground-spices", null, spices);

        cat("Oils & Ghee", "oils-ghee", "https://images.unsplash.com/photo-1474979266404-7f28db3f3248?w=200", null);
        cat("Pulses & Lentils", "pulses-lentils", "https://images.unsplash.com/photo-1613758947307-f3b8f5d80711?w=200", null);
        cat("Dairy & Beverages", "dairy-beverages", "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200", null);
        cat("Dry Fruits & Nuts", "dry-fruits", "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=200", null);
        cat("Snacks & Packaged", "snacks-packaged", "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=200", null);
        cat("Personal Care", "personal-care", "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=200", null);
        log.info("Seeded {} categories", categoryRepository.count());
    }

    private void seedProducts() {
        if (productRepository.count() > 0) return;
        User v1 = userRepository.findByEmail("vendor@test.com").orElse(null);
        User v2 = userRepository.findByEmail("vendor2@test.com").orElse(null);
        if (v1 == null) return;

        // Rice
        product(v1, "Premium Basmati Rice 5kg", "premium-basmati-rice-5kg",
                "Aged long-grain basmati rice, perfect for biryani and pulao",
                "rice", "India Gate", "450.00", "12", 500, true,
                "https://placehold.co/600x600/fefae0/283618?text=Premium+Basmati+Rice",
                "{\"Grain Length\":\"8mm+\",\"Aging\":\"2 Years\",\"Type\":\"Long Grain\",\"Weight\":\"5 kg\"}",
                "rice,basmati,premium,biryani,pulao");

        product(v1, "Sona Masoori Rice 10kg", "sona-masoori-rice-10kg",
                "Lightweight everyday rice, ideal for south Indian dishes",
                "rice", "Daawat", "620.00", "8", 350, true,
                "https://placehold.co/600x600/fefae0/283618?text=Sona+Masoori+Rice",
                "{\"Type\":\"Medium Grain\",\"Origin\":\"Andhra Pradesh\",\"Weight\":\"10 kg\"}",
                "rice,sona masoori,south indian,daily");

        // Spices
        product(v1, "Organic Turmeric Powder 500g", "organic-turmeric-powder-500g",
                "100% organic turmeric with 5% curcumin content",
                "ground-spices", "Organic India", "180.00", "15", 300, true,
                "https://placehold.co/600x600/fefae0/283618?text=Turmeric+Powder",
                "{\"Curcumin\":\"5%\",\"Origin\":\"Erode, TN\",\"Certification\":\"USDA Organic\",\"Weight\":\"500g\"}",
                "turmeric,organic,spices,healthy,haldi");

        product(v2 != null ? v2 : v1, "Kashmir Red Chilli Powder 250g", "kashmir-red-chilli-powder",
                "Premium Kashmiri chilli for rich color and mild heat",
                "ground-spices", "Everest", "145.00", "10", 400, true,
                "https://placehold.co/600x600/fefae0/283618?text=Red+Chilli+Powder",
                "{\"Heat Level\":\"Mild\",\"Color\":\"Deep Red\",\"Origin\":\"Kashmir\",\"Weight\":\"250g\"}",
                "chilli,kashmiri,red,spices,masala");

        product(v1, "Whole Garam Masala 200g", "whole-garam-masala-200g",
                "Hand-picked whole spices blend for authentic Indian cooking",
                "whole-spices", "MDH", "120.00", "5", 250, false,
                "https://placehold.co/600x600/fefae0/283618?text=Whole+Garam+Masala",
                "{\"Contents\":\"Cardamom, Cinnamon, Cloves, Bay Leaf\",\"Weight\":\"200g\"}",
                "garam masala,whole spices,indian cooking");

        // Oils
        product(v1, "Cold Pressed Coconut Oil 1L", "cold-pressed-coconut-oil-1l",
                "Virgin cold-pressed coconut oil for cooking and hair care",
                "oils-ghee", "KLF Nirmal", "320.00", "0", 200, true,
                "https://placehold.co/600x600/fefae0/283618?text=Coconut+Oil",
                "{\"Type\":\"Virgin Cold Pressed\",\"Volume\":\"1 Litre\",\"Usage\":\"Cooking & Hair\"}",
                "coconut oil,cold pressed,virgin,cooking,hair");

        product(v2 != null ? v2 : v1, "Extra Virgin Olive Oil 500ml", "extra-virgin-olive-oil-500ml",
                "Imported Italian extra virgin olive oil for salads and cooking",
                "oils-ghee", "Figaro", "550.00", "20", 150, true,
                "https://placehold.co/600x600/fefae0/283618?text=Olive+Oil",
                "{\"Type\":\"Extra Virgin\",\"Origin\":\"Italy\",\"Volume\":\"500ml\",\"Acidity\":\"<0.8%\"}",
                "olive oil,extra virgin,italian,healthy,salad");

        product(v1, "Pure Desi Ghee 1kg", "pure-desi-ghee-1kg",
                "Traditional cow ghee made from fresh cream",
                "oils-ghee", "Amul", "680.00", "5", 180, true,
                "https://placehold.co/600x600/fefae0/283618?text=Desi+Ghee",
                "{\"Source\":\"Cow Milk\",\"Method\":\"Traditional\",\"Weight\":\"1 kg\"}",
                "ghee,desi ghee,amul,cow ghee,pure");

        // Pulses
        product(v1, "Toor Dal Premium 1kg", "toor-dal-premium-1kg",
                "Polished toor dal, cooks fast with rich taste",
                "pulses-lentils", "Tata Sampann", "165.00", "8", 400, false,
                "https://placehold.co/600x600/fefae0/283618?text=Toor+Dal",
                "{\"Type\":\"Polished\",\"Cooking Time\":\"20 min\",\"Weight\":\"1 kg\"}",
                "toor dal,arhar,pulses,protein,daily");

        product(v2 != null ? v2 : v1, "Organic Moong Dal 1kg", "organic-moong-dal-1kg",
                "Split yellow moong dal, easy to digest and nutritious",
                "pulses-lentils", "24 Mantra", "195.00", "10", 280, false,
                "https://placehold.co/600x600/fefae0/283618?text=Moong+Dal",
                "{\"Type\":\"Split\",\"Certification\":\"Organic\",\"Weight\":\"1 kg\"}",
                "moong dal,organic,protein,healthy,lentils");

        // Dry Fruits
        product(v1, "California Almonds 500g", "california-almonds-500g",
                "Premium quality California almonds, rich in Vitamin E",
                "dry-fruits", "Happilo", "450.00", "18", 200, true,
                "https://placehold.co/600x600/fefae0/283618?text=Almonds",
                "{\"Origin\":\"California, USA\",\"Type\":\"Raw\",\"Weight\":\"500g\",\"Vitamin E\":\"High\"}",
                "almonds,california,dry fruits,nuts,healthy");

        product(v1, "Premium Cashews W320 1kg", "premium-cashews-w320-1kg",
                "Whole cashew nuts, grade W320, perfect for snacking",
                "dry-fruits", "Nutraj", "890.00", "12", 120, true,
                "https://placehold.co/600x600/fefae0/283618?text=Cashews",
                "{\"Grade\":\"W320\",\"Type\":\"Whole\",\"Origin\":\"Goa\",\"Weight\":\"1 kg\"}",
                "cashews,kaju,dry fruits,nuts,premium");

        log.info("Seeded {} products with images", productRepository.count());
    }

    private Category cat(String name, String slug, String image, Category parent) {
        return categoryRepository.save(Category.builder().categoryName(name).categorySlug(slug).categoryImage(image).parent(parent).build());
    }

    private void product(User vendor, String name, String slug, String desc, String catSlug,
                          String brand, String price, String discount, int stock, boolean featured,
                          String image, String specs, String tags) {
        productRepository.save(Product.builder()
                .vendor(vendor).productName(name).productSlug(slug)
                .shortDescription(desc)
                .category(categoryRepository.findByCategorySlug(catSlug).orElse(null))
                .brand(brand).basePrice(new BigDecimal(price))
                .discountPercentage(new BigDecimal(discount))
                .gstPercentage(new BigDecimal("18")).shippingCharge(BigDecimal.ZERO)
                .stockQuantity(stock).minimumOrderQuantity(1)
                .productStatus(Product.ProductStatus.APPROVED)
                .isFeatured(featured).thumbnailImage(image)
                .specifications(specs).tags(tags)
                .build());
    }

    private void createUser(String name, String email, String password, User.Role role, String company, String phone) {
        if (!userRepository.existsByEmail(email)) {
            userRepository.save(User.builder().name(name).email(email).password(passwordEncoder.encode(password))
                    .role(role).companyName(company).phone(phone).isActive(true).isApproved(true).build());
            log.info("Seeded user: {} ({})", email, role);
        }
    }
}
