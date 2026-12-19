/* --------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 * ------------------------------------------------------------------------------------------ */

import * as assert from 'node:assert/strict';
import {PassThrough} from 'node:stream';
import {test} from 'node:test';
import {ProtocolClient} from '../protocolClient';

test('a failed response preserves the awaiting caller in the stack', async () => {
	const input = new PassThrough();
	const output = new PassThrough();
	class TestClient extends ProtocolClient {
		constructor() {
			super();
			this.connect(input, output);
		}
	}

	const client = new TestClient();
	output.once('data', data => {
		const request = JSON.parse(data.toString().split('\r\n\r\n')[1]);
		const body = JSON.stringify({
			type: 'response', seq: 1, request_seq: request.seq,
			command: request.command, success: false, message: 'not stopped'
		});
		setImmediate(() => input.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`));
	});

	async function requestThreads() {
		await client.send('threads');
	}

	await assert.rejects(requestThreads(), {message: 'not stopped', stack: /requestThreads/});
});
