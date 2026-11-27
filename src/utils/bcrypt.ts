import bcrypt from 'bcrypt';

export const hashPassword = async (password: string) =>
    await bcrypt.hash(password, Number(12));

export const comparePassword = async (
    plainTextPassword: string,
    hashedPassword: string,
) => {
    if (!plainTextPassword || !hashedPassword) {
        return false;
    }
    return await bcrypt.compare(plainTextPassword, hashedPassword);
};
