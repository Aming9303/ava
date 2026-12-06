import {serial, withFixture} from './helpers/watch.js';

for (const args of [['--randomize'], ['--seed=watch-seed']]) {
	serial(`retains the random seed across watch reruns (${args[0]})`, withFixture('basic'), async (t, fixture) => {
		const seedFrom = ({stdout, stderr}) => /Random seed: ([\w\-.]+)/u.exec(`${stdout}${stderr}`)?.[1];
		await fixture.watch({
			async 1(result) {
				const seed = seedFrom(result);
				t.truthy(seed);
				if (args[0].startsWith('--seed=')) {
					t.is(seed, 'watch-seed');
				}

				await this.touch('source.js');
				return seed;
			},
			async 2(result, seed) {
				t.is(seedFrom(result), seed);
				this.done();
			},
		}, args);
	});
}
