import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const cars = [
  // Maruti Swift — 4 variants
  { make: "Maruti", model: "Swift", variant: "LXI MT", price: 649000, fuelType: "Petrol", transmission: "Manual", bodyType: "Hatchback", mileage: 24.8, safetyRating: 3.2, reviewScore: 4.0 },
  { make: "Maruti", model: "Swift", variant: "VXI AMT", price: 799000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 22.5, safetyRating: 3.5, reviewScore: 4.2 },
  { make: "Maruti", model: "Swift", variant: "ZXI Plus AMT", price: 899000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 22.0, safetyRating: 3.8, reviewScore: 4.3 },
  { make: "Maruti", model: "Swift", variant: "ZXI Plus Dual Tone", price: 949000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 22.0, safetyRating: 3.8, reviewScore: 4.3 },

  { make: "Maruti", model: "Baleno", variant: "Alpha CVT", price: 949000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 22.0, safetyRating: 3.8, reviewScore: 4.3 },

  // Maruti Brezza — 4 variants
  { make: "Maruti", model: "Brezza", variant: "LXI MT", price: 949000, fuelType: "Petrol", transmission: "Manual", bodyType: "Compact SUV", mileage: 20.5, safetyRating: 3.8, reviewScore: 4.1 },
  { make: "Maruti", model: "Brezza", variant: "VXI AT", price: 1149000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 19.9, safetyRating: 4.0, reviewScore: 4.2 },
  { make: "Maruti", model: "Brezza", variant: "ZXI Plus AT", price: 1399000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 19.8, safetyRating: 4.2, reviewScore: 4.4 },
  { make: "Maruti", model: "Brezza", variant: "ZXI Plus Dual Tone AT", price: 1449000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 19.8, safetyRating: 4.2, reviewScore: 4.4 },

  { make: "Maruti", model: "Grand Vitara", variant: "ZXI Plus AT", price: 1899000, fuelType: "Hybrid", transmission: "Automatic", bodyType: "SUV", mileage: 27.9, safetyRating: 4.5, reviewScore: 4.5 },
  { make: "Maruti", model: "Ertiga", variant: "ZXI Plus AT", price: 1299000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 20.3, safetyRating: 4.0, reviewScore: 4.3 },
  { make: "Maruti", model: "Fronx", variant: "Alpha Turbo AT", price: 1199000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 20.5, safetyRating: 4.0, reviewScore: 4.2 },

  // Hyundai
  { make: "Hyundai", model: "i20", variant: "Asta DCT", price: 1095000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 20.4, safetyRating: 4.0, reviewScore: 4.4 },

  // Hyundai Venue — 4 variants
  { make: "Hyundai", model: "Venue", variant: "E 1.2 MT", price: 799000, fuelType: "Petrol", transmission: "Manual", bodyType: "Compact SUV", mileage: 18.5, safetyRating: 3.8, reviewScore: 4.0 },
  { make: "Hyundai", model: "Venue", variant: "S(O) Turbo DCT", price: 1199000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.0, safetyRating: 4.1, reviewScore: 4.2 },
  { make: "Hyundai", model: "Venue", variant: "SX Turbo DCT", price: 1349000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.2, safetyRating: 4.3, reviewScore: 4.3 },
  { make: "Hyundai", model: "Venue", variant: "SX(O) Knight DCT", price: 1399000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.2, safetyRating: 4.3, reviewScore: 4.3 },

  // Hyundai Creta — 5 variants
  { make: "Hyundai", model: "Creta", variant: "E 1.5 MT", price: 1099000, fuelType: "Petrol", transmission: "Manual", bodyType: "SUV", mileage: 17.4, safetyRating: 4.0, reviewScore: 4.3 },
  { make: "Hyundai", model: "Creta", variant: "EX 1.5 MT", price: 1249000, fuelType: "Petrol", transmission: "Manual", bodyType: "SUV", mileage: 17.4, safetyRating: 4.2, reviewScore: 4.4 },
  { make: "Hyundai", model: "Creta", variant: "S(O) CVT", price: 1549000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 17.0, safetyRating: 4.4, reviewScore: 4.5 },
  { make: "Hyundai", model: "Creta", variant: "SX 1.5 DCT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 17.2, safetyRating: 4.5, reviewScore: 4.5 },
  { make: "Hyundai", model: "Creta", variant: "SX(O) DCT", price: 1899000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 17.4, safetyRating: 4.5, reviewScore: 4.6 },

  { make: "Hyundai", model: "Verna", variant: "SX(O) Turbo DCT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", mileage: 18.6, safetyRating: 4.4, reviewScore: 4.5 },
  { make: "Hyundai", model: "Exter", variant: "SX AMT", price: 999000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 19.2, safetyRating: 4.0, reviewScore: 4.1 },
  { make: "Hyundai", model: "Alcazar", variant: "Signature AT", price: 2199000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 16.8, safetyRating: 4.6, reviewScore: 4.4 },

  // Tata
  { make: "Tata", model: "Punch", variant: "Accomplished AMT", price: 1099000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 20.1, safetyRating: 4.5, reviewScore: 4.3 },

  // Tata Nexon — 5 variants
  { make: "Tata", model: "Nexon", variant: "Smart 1.2 MT", price: 799000, fuelType: "Petrol", transmission: "Manual", bodyType: "Compact SUV", mileage: 17.4, safetyRating: 4.5, reviewScore: 4.2 },
  { make: "Tata", model: "Nexon", variant: "Pure Plus AMT", price: 999000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.0, safetyRating: 4.8, reviewScore: 4.3 },
  { make: "Tata", model: "Nexon", variant: "Creative Plus DCA", price: 1299000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.2, safetyRating: 4.9, reviewScore: 4.4 },
  { make: "Tata", model: "Nexon", variant: "Fearless Plus S DCA", price: 1499000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.4, safetyRating: 5.0, reviewScore: 4.5 },
  { make: "Tata", model: "Nexon", variant: "Fearless Plus Dark DCA", price: 1549000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.4, safetyRating: 5.0, reviewScore: 4.5 },

  { make: "Tata", model: "Harrier", variant: "XZA Plus Dark", price: 2299000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 16.0, safetyRating: 4.8, reviewScore: 4.4 },
  { make: "Tata", model: "Safari", variant: "XZA Plus Dark", price: 2499000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 16.5, safetyRating: 4.8, reviewScore: 4.5 },
  { make: "Tata", model: "Altroz", variant: "XZ Plus DCA", price: 999000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 19.0, safetyRating: 5.0, reviewScore: 4.2 },
  { make: "Tata", model: "Tiago", variant: "XZ Plus AMT", price: 799000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 19.6, safetyRating: 4.0, reviewScore: 4.0 },

  // Mahindra
  { make: "Mahindra", model: "XUV300", variant: "W8(O) AMT", price: 1299000, fuelType: "Diesel", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.0, safetyRating: 4.5, reviewScore: 4.2 },
  { make: "Mahindra", model: "XUV700", variant: "AX7 L AT", price: 2499000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 15.0, safetyRating: 4.9, reviewScore: 4.6 },
  { make: "Mahindra", model: "Scorpio-N", variant: "Z8 L AT", price: 2199000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 14.5, safetyRating: 4.7, reviewScore: 4.5 },
  { make: "Mahindra", model: "Thar", variant: "LX AT", price: 1699000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 12.5, safetyRating: 4.0, reviewScore: 4.4 },
  { make: "Mahindra", model: "Bolero Neo", variant: "N10 AMT", price: 1199000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 17.5, safetyRating: 3.8, reviewScore: 4.0 },

  // Toyota
  { make: "Toyota", model: "Glanza", variant: "V CVT", price: 999000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Hatchback", mileage: 22.3, safetyRating: 3.8, reviewScore: 4.1 },
  { make: "Toyota", model: "Urban Cruiser Hyryder", variant: "V NeoDrive AT", price: 1699000, fuelType: "Hybrid", transmission: "Automatic", bodyType: "SUV", mileage: 27.1, safetyRating: 4.6, reviewScore: 4.5 },
  { make: "Toyota", model: "Innova Crysta", variant: "ZX AT", price: 2699000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 14.3, safetyRating: 4.7, reviewScore: 4.6 },
  { make: "Toyota", model: "Fortuner", variant: "4x2 AT", price: 3499000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 10.5, safetyRating: 4.8, reviewScore: 4.7 },

  // Honda
  { make: "Honda", model: "Amaze", variant: "VX CVT", price: 999000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", mileage: 18.6, safetyRating: 4.0, reviewScore: 4.2 },
  { make: "Honda", model: "City", variant: "ZX CVT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", mileage: 17.8, safetyRating: 4.5, reviewScore: 4.5 },
  { make: "Honda", model: "Elevate", variant: "ZX CVT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 16.5, safetyRating: 4.4, reviewScore: 4.3 },
  { make: "Honda", model: "WR-V", variant: "VX CVT", price: 1199000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 17.5, safetyRating: 4.0, reviewScore: 4.1 },

  // Kia Sonet — 4 variants
  { make: "Kia", model: "Sonet", variant: "HTK 1.2 MT", price: 799000, fuelType: "Petrol", transmission: "Manual", bodyType: "Compact SUV", mileage: 18.4, safetyRating: 4.0, reviewScore: 4.2 },
  { make: "Kia", model: "Sonet", variant: "HTX 1.5 AT", price: 1149000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.0, safetyRating: 4.2, reviewScore: 4.3 },
  { make: "Kia", model: "Sonet", variant: "GTX Plus DCT", price: 1399000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.2, safetyRating: 4.3, reviewScore: 4.4 },
  { make: "Kia", model: "Sonet", variant: "X-Line DCT", price: 1449000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 18.2, safetyRating: 4.3, reviewScore: 4.4 },

  // Kia Seltos — 5 variants
  { make: "Kia", model: "Seltos", variant: "HTK 1.5 MT", price: 1099000, fuelType: "Petrol", transmission: "Manual", bodyType: "SUV", mileage: 16.8, safetyRating: 4.2, reviewScore: 4.3 },
  { make: "Kia", model: "Seltos", variant: "HTX 1.5 CVT", price: 1399000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 16.5, safetyRating: 4.4, reviewScore: 4.4 },
  { make: "Kia", model: "Seltos", variant: "GTX 1.4 Turbo DCT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 16.0, safetyRating: 4.5, reviewScore: 4.5 },
  { make: "Kia", model: "Seltos", variant: "GTX Plus DCT", price: 1899000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 16.8, safetyRating: 4.5, reviewScore: 4.5 },
  { make: "Kia", model: "Seltos", variant: "X-Line DCT", price: 1949000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 16.8, safetyRating: 4.5, reviewScore: 4.5 },

  { make: "Kia", model: "Carens", variant: "Luxury Plus DCT", price: 1799000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 16.2, safetyRating: 4.4, reviewScore: 4.3 },
  { make: "Kia", model: "EV6", variant: "GT Line AWD", price: 6599000, fuelType: "Electric", transmission: "Automatic", bodyType: "SUV", mileage: 0, safetyRating: 4.9, reviewScore: 4.6 },

  // Skoda
  { make: "Skoda", model: "Slavia", variant: "Style AT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", mileage: 18.1, safetyRating: 4.5, reviewScore: 4.4 },
  { make: "Skoda", model: "Kushaq", variant: "Style AT", price: 1699000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 17.9, safetyRating: 4.6, reviewScore: 4.4 },
  { make: "Skoda", model: "Kodiaq", variant: "L&K AT", price: 3999000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", mileage: 14.0, safetyRating: 4.8, reviewScore: 4.5 },
  { make: "Skoda", model: "Kylaq", variant: "Prestige AT", price: 1199000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Compact SUV", mileage: 19.0, safetyRating: 4.3, reviewScore: 4.2 },
  { make: "Maruti", model: "Ciaz", variant: "Alpha AT", price: 1299000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", mileage: 20.7, safetyRating: 4.0, reviewScore: 4.1 },
];

async function main() {
  console.log("Seeding database (upsert)...");
  let upserted = 0;

  for (const car of cars) {
    await prisma.car.upsert({
      where: {
        make_model_variant: {
          make: car.make,
          model: car.model,
          variant: car.variant,
        },
      },
      update: car,
      create: car,
    });
    upserted++;
  }

  const total = await prisma.car.count();
  console.log(`Upserted ${upserted} cars. Total in database: ${total}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
