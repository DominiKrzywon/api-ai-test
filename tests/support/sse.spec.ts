import { expect, test } from "@playwright/test";
import {
  findDoneEvents,
  findFinalDoneEvent,
  parseSseJsonEvents,
} from "../../support/sse";

interface TestEvent {
  done: boolean;
  response?: string;
}

test.describe("SSE JSON helper", () => {
  test("parses pretty-printed JSON spread across multiple data lines", () => {
    // given
    const body =
      'data:{\ndata:  "response": "hello",\ndata:  "done": false\ndata:}\n\n';

    // when
    const events = parseSseJsonEvents<TestEvent>(body);

    // then
    expect(events).toEqual([{ response: "hello", done: false }]);
  });

  test("parses multiple CRLF-delimited events and accepts an optional space after data colon", () => {
    // given
    const body =
      'data: {"response":"hello","done":false}\r\n\r\ndata: {"done":true}\r\n\r\n';

    // when
    const events = parseSseJsonEvents<TestEvent>(body);

    // then
    expect(events).toEqual([
      { response: "hello", done: false },
      { done: true },
    ]);
  });

  test("parses UTF-8 buffer input", () => {
    // given
    const body = Buffer.from(
      'data:{"response":"zażółć","done":false}\n\n',
      "utf8",
    );

    // when
    const events = parseSseJsonEvents<TestEvent>(body);

    // then
    expect(events).toEqual([{ response: "zażółć", done: false }]);
  });

  test("ignores SSE metadata, comments, and blocks without data lines", () => {
    // given
    const body =
      ': keep-alive\n\nid: 42\nevent: chunk\ndata:{"done":true}\n\nretry: 1000\n\n';

    // when
    const events = parseSseJsonEvents<TestEvent>(body);

    // then
    expect(events).toEqual([{ done: true }]);
  });

  test("reports the event number and payload for malformed JSON", () => {
    // given
    const body = 'data:{"done":false}\n\ndata:{not-json}\n\n';

    // when
    const parse = () => parseSseJsonEvents<TestEvent>(body);

    // then
    expect(parse).toThrow(
      /Failed to parse SSE JSON event 2:.*Payload: \{not-json\}/,
    );
  });

  test("finds every done event across a tool-calling loop", () => {
    // given
    const events: TestEvent[] = [
      { done: false },
      { done: true },
      { done: false },
      { done: true },
    ];

    // when
    const doneEvents = findDoneEvents(events);

    // then
    expect(doneEvents).toEqual([events[1], events[3]]);
  });

  test("returns the last event when it terminates the stream", () => {
    // given
    const events: TestEvent[] = [{ done: false }, { done: true }];

    // when
    const finalDoneEvent = findFinalDoneEvent(events);

    // then
    expect(finalDoneEvent).toBe(events.at(-1));
  });

  test("rejects an empty stream as incomplete", () => {
    // given
    const events: TestEvent[] = [];

    // when
    const findFinalEvent = () => findFinalDoneEvent(events);

    // then
    expect(findFinalEvent).toThrow("SSE stream does not end with done=true");
  });

  test("rejects a stream whose last event is not done", () => {
    // given
    const events: TestEvent[] = [{ done: true }, { done: false }];

    // when
    const findFinalEvent = () => findFinalDoneEvent(events);

    // then
    expect(findFinalEvent).toThrow("SSE stream does not end with done=true");
  });
});
