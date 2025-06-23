import { faker } from '@faker-js/faker';

export const createUserFixture = () => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  createdAt: faker.date.recent(),
  updatedAt: faker.date.recent()
});
