/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { DebugClient } = require('../lib/main');

const fixture = path.join(__dirname, 'fixtures', 'argvAdapter.js');

async function requestArgs(client) {
	try {
		await client.start();
		return (await client.customRequest('argv')).body;
	} finally {
		await client.stop();
	}
}

test('existing constructors launch the adapter without extra arguments', async () => {
	const body = await requestArgs(new DebugClient(process.execPath, fixture, 'test'));
	assert.deepEqual(body.args, []);
});

test('launches the adapter with each additional argument unchanged', async () => {
	const args = ['--dap', 'two words', '', '--label=こんにちは'];
	const spawnOptions = { env: { ...process.env, DEBUG_ADAPTER_TEST_ARGV: 'kept' } };
	const body = await requestArgs(new DebugClient(process.execPath, fixture, 'test', spawnOptions, false, args));
	assert.deepEqual(body.args, args);
	assert.equal(body.env, 'kept');
});

test('an explicit empty additional-argument list behaves like the default', async () => {
	const body = await requestArgs(new DebugClient(process.execPath, fixture, 'test', undefined, undefined, []));
	assert.deepEqual(body.args, []);
});
