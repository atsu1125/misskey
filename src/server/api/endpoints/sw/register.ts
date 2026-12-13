import $ from 'cafy';
import Subscription from '../../../../models/sw-subscription';
import define from '../../define';
import fetchMeta from '../../../../misc/fetch-meta';
import { ApiError } from '../../error';
import { isValidEndpoint } from '../../../../services/push-notification';

export const meta = {
	tags: ['account'],

	requireCredential: true,

	params: {
		endpoint: {
			validator: $.str
		},

		auth: {
			validator: $.str
		},

		publickey: {
			validator: $.str
		}
	},

	errors: {
		invalidEndpoint: {
			message: 'Invalid push endpoint.',
			code: 'INVALID_ENDPOINT',
			id: '4432adbe-17c0-4f9f-b43c-9ceb2f8910fe',
		},
	},
};

export default define(meta, async (ps, user) => {
	if (!isValidEndpoint(ps.endpoint)) {
		throw new ApiError(meta.errors.invalidEndpoint);
	}
	// if already subscribed
	const exist = await Subscription.findOne({
		userId: user._id,
		endpoint: ps.endpoint,
		auth: ps.auth,
		publickey: ps.publickey,
		deletedAt: { $exists: false }
	});

	const instance = await fetchMeta();

	if (exist != null) {
		return {
			state: 'already-subscribed',
			key: instance.swPublicKey
		};
	}

	await Subscription.insert({
		userId: user._id,
		endpoint: ps.endpoint,
		auth: ps.auth,
		publickey: ps.publickey
	});

	return {
		state: 'subscribed',
		key: instance.swPublicKey
	};
});
