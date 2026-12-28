/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

let buffer = Buffer.alloc(0);
let seq = 1;
process.stdin.on('data', chunk => {
	buffer = Buffer.concat([buffer, chunk]);
	while (true) {
		const headerEnd = buffer.indexOf('\r\n\r\n');
		if (headerEnd === -1) return;
		const length = Number(buffer.toString('ascii', 0, headerEnd).split(':')[1]);
		const end = headerEnd + 4 + length;
		if (buffer.length < end) return;
		const request = JSON.parse(buffer.toString('utf8', headerEnd + 4, end));
		buffer = buffer.subarray(end);
		const response = JSON.stringify({
			seq: seq++,
			type: 'response',
			request_seq: request.seq,
			command: request.command,
			success: true,
			body: { args: process.argv.slice(2), env: process.env.DEBUG_ADAPTER_TEST_ARGV }
		});
		process.stdout.write(`Content-Length: ${Buffer.byteLength(response)}\r\n\r\n${response}`);
	}
});
