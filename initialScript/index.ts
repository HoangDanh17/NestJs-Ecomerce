import envConfig from 'src/shared/config';
import { RoleName } from 'src/shared/constants/role.constant';
import { HashingService } from 'src/shared/services/hashing.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import 'dotenv/config';

const prisma = new PrismaService();
const hashingService = new HashingService();
const main = async () => {
  const roleCount = await prisma.role.count();
  if (roleCount > 0) {
    throw new Error('Role already exists');
  }
  const roles = await prisma.role.createMany({
    data: [
      { name: RoleName.Admin, description: 'Admin role' },
      { name: RoleName.Client, description: 'Client role' },
      { name: RoleName.Seller, description: 'Seller role' },
    ],
  });
  const adminRole = await prisma.role.findUniqueOrThrow({
    where: {
      name: RoleName.Admin,
    },
  });
  const hashPassword = await hashingService.hash(envConfig.ADMIN_PASSWORD);
  const adminUser = await prisma.user.create({
    data: {
      email: envConfig.ADMIN_EMAIL,
      password: hashPassword,
      name: envConfig.ADMIN_NAME,
      phoneNumber: envConfig.ADMIN_PHONENUMBER,
      roleId: adminRole.id,
    },
  });
  return { createdRoleCount: roles.count, adminUser };
};
main()
  .then(({ adminUser, createdRoleCount }) => {
    console.log(`created ${createdRoleCount} roles`);
    console.log(`created ${adminUser.email} roles`);
  })
  .catch((error) => {
    console.error('Error during initialization:', error);
  });
