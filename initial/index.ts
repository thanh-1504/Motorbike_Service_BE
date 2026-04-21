import * as bcrypt from 'bcrypt';
import 'dotenv/config';
import { VehicleType } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';

// const adapter = new PrismaPg({
//   connectionString: process.env.DATABASE_URL as string,
// });

// const prisma = new PrismaClient({ adapter });
const prisma = new PrismaService();

async function seedRoles() {
  const roleCount = await prisma.role.count();
  if (roleCount > 0) {
    console.log('Skip roles: table already has data');
    return;
  }

  await prisma.role.createMany({
    data: [
      { role_name: 'ADMIN' },
      { role_name: 'RECEPTIONIST' },
      { role_name: 'TECHNICIAN' },
    ],
  });

  console.log('Seeded roles');
}

async function seedUsers() {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log('Skip users: table already has data');
    return;
  }

  const roles = await prisma.role.findMany({
    where: {
      role_name: {
        in: ['ADMIN', 'RECEPTIONIST', 'TECHNICIAN'],
      },
    },
  });

  if (roles.length < 3) {
    throw new Error(
      'Missing required roles. Seed roles first before seeding users.',
    );
  }

  const roleMap = new Map(roles.map((role) => [role.role_name, role.id]));
  const defaultPassword = await bcrypt.hash('123456Aa@', 12);

  await prisma.user.createMany({
    data: [
      {
        username: 'admin',
        password: defaultPassword,
        fullname: 'System Admin',
        phone: '0900000001',
        email: 'admin@gara.local',
        specialization: 'System Administration',
        role_id: roleMap.get('ADMIN') as number,
      },
      {
        username: 'letan',
        password: defaultPassword,
        fullname: 'Le Tan Mac Dinh',
        phone: '0900000002',
        email: 'letan@gara.local',
        specialization: 'Tiep nhan khach hang',
        role_id: roleMap.get('RECEPTIONIST') as number,
      },
      {
        username: 'ktv',
        password: defaultPassword,
        fullname: 'Ky Thuat Vien Mac Dinh',
        phone: '0900000003',
        email: 'ktv@gara.local',
        specialization: 'Bao duong va sua chua',
        role_id: roleMap.get('TECHNICIAN') as number,
      },
    ],
  });

  console.log('Seeded users');
  console.log('Default seeded user password: 123456Aa@');
}

async function seedCustomers() {
  const customerCount = await prisma.customer.count();
  if (customerCount > 0) {
    console.log('Skip customers: table already has data');
    return;
  }

  await prisma.customer.createMany({
    data: [
      {
        phone: '0911111111',
        customer_name: 'Nguyen Van A',
        address: 'Thu Duc, TP HCM',
      },
      {
        phone: '0922222222',
        customer_name: 'Tran Thi B',
        address: 'Di An, Binh Duong',
      },
      {
        phone: '0933333333',
        customer_name: 'Le Van C',
        address: 'Bien Hoa, Dong Nai',
      },
    ],
  });

  console.log('Seeded customers');
}

async function seedServices() {
  const serviceCount = await prisma.service.count();
  if (serviceCount > 0) {
    console.log('Skip services: table already has data');
    return;
  }

  const services = await prisma.$transaction(async (tx) => {
    const createdServices = await Promise.all([
      tx.service.create({
        data: {
          service_name: 'Thay nhot dinh ky',
          duration_minutes: 30,
          image_url:
            'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3',
        },
      }),
      tx.service.create({
        data: {
          service_name: 'Bao duong tong quat',
          duration_minutes: 90,
          image_url:
            'https://images.unsplash.com/photo-1503376780353-7e6692767b70',
        },
      }),
      tx.service.create({
        data: {
          service_name: 'Canh chinh phanh',
          duration_minutes: 45,
          image_url:
            'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7',
        },
      }),
    ]);

    await tx.servicePrice.createMany({
      data: [
        {
          service_id: createdServices[0].id,
          vehicle_type: VehicleType.XE_SO,
          price: 120000,
        },
        {
          service_id: createdServices[0].id,
          vehicle_type: VehicleType.XE_TAY_GA,
          price: 150000,
        },
        {
          service_id: createdServices[0].id,
          vehicle_type: VehicleType.PKL,
          price: 220000,
        },
        {
          service_id: createdServices[1].id,
          vehicle_type: VehicleType.XE_SO,
          price: 350000,
        },
        {
          service_id: createdServices[1].id,
          vehicle_type: VehicleType.XE_TAY_GA,
          price: 450000,
        },
        {
          service_id: createdServices[1].id,
          vehicle_type: VehicleType.PKL,
          price: 650000,
        },
        {
          service_id: createdServices[2].id,
          vehicle_type: VehicleType.XE_SO,
          price: 180000,
        },
        {
          service_id: createdServices[2].id,
          vehicle_type: VehicleType.XE_TAY_GA,
          price: 210000,
        },
        {
          service_id: createdServices[2].id,
          vehicle_type: VehicleType.PKL,
          price: 320000,
        },
      ],
    });

    return createdServices;
  });

  console.log(
    `Seeded services: ${services.map((service) => service.service_name).join(', ')}`,
  );
}

async function seedServiceCrudContext() {
  const repairOrderServiceCount = await prisma.repairOrderService.count();
  if (repairOrderServiceCount > 0) {
    console.log(
      'Skip service CRUD context: repair_order_services table already has data',
    );
    return;
  }

  const linkedService = await prisma.service.findFirst({
    where: { service_name: 'Bao duong tong quat' },
    include: { prices: true },
  });

  if (!linkedService) {
    console.log(
      'Skip service CRUD context: required seeded service was not found',
    );
    return;
  }

  const receptionistRole = await prisma.role.findUnique({
    where: { role_name: 'RECEPTIONIST' },
  });
  const technicianRole = await prisma.role.findUnique({
    where: { role_name: 'TECHNICIAN' },
  });

  if (!receptionistRole || !technicianRole) {
    console.log('Skip service CRUD context: required roles were not found');
    return;
  }

  const receptionist = await prisma.user.findFirst({
    where: { role_id: receptionistRole.id, is_active: true },
  });
  const technician = await prisma.user.findFirst({
    where: { role_id: technicianRole.id, is_active: true },
  });
  const customer = await prisma.customer.findFirst({
    orderBy: { id: 'asc' },
  });

  if (!receptionist || !technician || !customer) {
    console.log(
      'Skip service CRUD context: missing receptionist, technician, or customer',
    );
    return;
  }

  let vehicle = await prisma.vehicle.findFirst({
    where: { customer_id: customer.id },
    orderBy: { id: 'asc' },
  });

  if (!vehicle) {
    vehicle = await prisma.vehicle.create({
      data: {
        license_plate: `59CRUD${customer.id}`,
        brand: 'Honda',
        vehicle_type: VehicleType.XE_SO,
        model: 'Wave Alpha',
        current_km: 12000,
        customer_id: customer.id,
      },
    });
  }

  const repairOrder = await prisma.repairOrder.create({
    data: {
      customer_id: customer.id,
      vehicle_id: vehicle.id,
      receptionist_id: receptionist.id,
      technician_id: technician.id,
      symptom_note: 'Don test API delete service',
    },
  });

  const linkedPrice =
    linkedService.prices.find((price) => price.vehicle_type === VehicleType.XE_SO)
      ?.price ?? 0;

  await prisma.repairOrderService.create({
    data: {
      repair_order_id: repairOrder.id,
      service_id: linkedService.id,
      applied_price: linkedPrice,
    },
  });

  console.log(
    `Seeded service CRUD context: service "${linkedService.service_name}" is now linked to repair order ${repairOrder.id}`,
  );
  console.log(
    'You can use an unlinked service for hard delete test, and "Bao duong tong quat" for soft delete test',
  );
}

async function main() {
  await seedRoles();
  await seedUsers();
  await seedCustomers();
  await seedServices();
  await seedServiceCrudContext();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Seed failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
