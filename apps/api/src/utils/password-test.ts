import { hashPassword, comparePassword } from "./password.util";

const testPassword = async () => {
  const password = "FlowPilot@123";

  const hashedPassword = await hashPassword(password);
  console.log("Genereated hash: ", hashedPassword);

  const isCorrect = await comparePassword(password, hashedPassword);
  console.log("Correct password: ", isCorrect);

  const isIncorrect = await comparePassword("Wrong Password", hashedPassword);
  console.log("Correct password: ", isIncorrect);
};

testPassword();
