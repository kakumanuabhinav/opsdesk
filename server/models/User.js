import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
	name: { type: String, required: true, trim: true, maxlength: 80 },
	email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
	password: { type: String, required: true, minlength: 8, select: false },
	role: { type: String, enum: ['admin', 'engineer'], default: 'engineer', required: true },
}, {
	timestamps: true,
	toJSON: {
		transform(_document, result) {
			delete result.password;
			delete result.__v;
			return result;
		},
	},
});

userSchema.pre('save', async function hashPassword() {
	if (!this.isModified('password')) return;
	this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
	return bcrypt.compare(candidate, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
