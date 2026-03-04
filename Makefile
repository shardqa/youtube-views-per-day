APP_NAME := youtube-views-per-day
XPI := $(APP_NAME).xpi
SRC := manifest.json styles.css content options
.PHONY: build clean rebuild
build:
	rm -f $(XPI)
	zip -r $(XPI) $(SRC)
clean:
	rm -f $(XPI)
rebuild: clean build
